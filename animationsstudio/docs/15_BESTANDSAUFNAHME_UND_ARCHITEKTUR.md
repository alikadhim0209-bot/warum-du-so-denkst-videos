# Bestandsaufnahme und Architektur – Master-Auftrag 13

Stand: 29.11.2026 · Repository `alikadhim0209-bot/warum-du-so-denkst-videos`, Ordner `animationsstudio/`, Zweig `ccr-228fa3e2-1dl3xu`.
Ausgangspunkt der Bestandsaufnahme war der Stand `d5cd5ff` (Ende Auftrag 12).

**Wie diese Bestandsaufnahme entstanden ist.** Ich habe nicht die früheren Berichte zusammengefasst, sondern den Code gelesen
(die Kette von der Textanalyse bis zur Prüfung Zeile für Zeile), vor jeder Änderung alle bestehenden Tests ausgeführt
(371 von 372 Testfällen bestanden, wie Ende Auftrag 12) und dann fünf Geschichten durch eine neue Steuerung laufen lassen, die jede Übergabe zwischen
den Modulen misst. Wo eine Aussage aus einer Messung stammt, steht die Zahl dabei. Was ich nur aus dem Code schließe, ist als
„laut Code“ gekennzeichnet. Bilder hat in diesem Auftrag niemand angesehen, auch ich nicht: Es wurde nichts gerendert.

---

## 1. Der tatsächliche Stand in einem Absatz

Das Studio besteht aus rund 14 900 Zeilen Python (Stand Auftrag 12) und ist an den **Rändern** stark: Figuren, Monster,
Materialien, Kamera-Rig, Gang mit Anlauf und Schlussschritt, Vermessung und Bildanalyse sind getestet und halten ihre Grenzen.
In der **Mitte** ist es schwach: Zwischen dem Text der Geschichte und der gebauten Szene liegen drei kleine Module mit zusammen
613 Zeilen (`geschichte.py` 229, `planung.py` 111, `regie.py` 273). Sie verstehen die Geschichte über Wortlisten, planen die Kamera
nach einer Quote und stellen Figuren auf feste Plätze. Genau dort entstehen die Fehler, die Auftrag 12 an den Clips gezeigt hat.
Dazu kommt ein Fehler der Buchführung: Die alte Kette meldet jeden Schritt als „ok“ und am Ende „fertig“, gleichgültig, was die
Prüfungen ergeben haben.

---

## 2. Wie der Film heute entsteht – und wo Entscheidungen verloren gehen

```
Text ──► studio/geschichte.py ──► drehbuch/1 ──► studio/planung.py ──► plan/1 ──► studio/regie.py (in Blender) ──► Szene
          Wortlisten                 JSON           Kamera nach Quote     JSON      feste Plätze, eigene Entscheidungen
                                                                                          │
                                       qa/szene_vermessen.py ◄──────────────────────────┘
                                                │
                                       qa/videoanalyse.py (26 Regeln) ──► studio/selbstkorrektur.py (nur Bildausschnitt)
```

Im Code nachgelesen und in den Läufen gemessen:

| Stelle | Was geschieht | Folge | Beleg |
|---|---|---|---|
| `geschichte.py` | Die Richtung einer Bewegung wird nie gelesen. Gehen ist immer „rechts“, Rennen „links“, sobald ein Monster da ist, Monster bewegen sich immer nach „links“ | Jede Richtung in jedem automatisch erzeugten Drehbuch ist eine Annahme | Zeilen 199, 212; im Entscheidungsregister aller fünf Läufe steht jede Richtung als „annahme“ |
| `geschichte.py` | Es gibt genau eine Hauptfigur („kind“); sie ist der häufigste großgeschriebene Name, der mindestens zweimal vorkommt | „Das Kind“ ohne Namen wird nicht als Figur erkannt; zwei Menschen sind nicht möglich | Zeilen 129–137, 165 |
| `planung.py` | Die Kamerabewegung (statisch, Push-in, Schwenk) wird der Einstellung zugeteilt, die gerade den größten Rückstand zur Quote des Stils hat | Ob die Kamera fährt, hängt von der Zählung ab, nicht vom Inhalt des Satzes | Zeilen 79–81 |
| `planung.py` | Kameraziel ist immer eine Figur oder „beide“ | Ein Satz über die Umgebung bekommt eine Einstellung auf die Figur | `_groesse()`; 3 Befunde `kamera.umgebungssatz` in den Läufen |
| `regie.py` | Jedes Monster wird auf `info["monster_x"]` gestellt | Zwei Monster stehen am selben Platz, bis sich zufällig eines bewegt | Zeile 162; Gegenprobe Auftrag 12: Abstand 0,0 m |
| `regie.py` | Ist in Gehrichtung kein Platz, dreht die Regie die Richtung um – ohne Eintrag irgendwo | Plan und Bau widersprechen sich; kein Bericht nennt es | Zeilen 195–197; in 3 von 5 Läufen gemessen |
| `regie.py` | Ein Weg wird am Bühnenrand (±2,3 m) gekürzt, die Beine laufen weiter | „Rennen auf der Stelle“ | Zeile 212; Geschichte A: 0,34 m von 2,80 m (12 %) |
| `skripte/13` | Von der Szenenprüfung werden nur Meldungen der Stufe „fehler“ übernommen | Hinweise der eigenen Prüfung verschwinden | Zeile 108; in den fünf Läufen 12 solche Hinweise |
| `skripte/13` | Jeder Schritt wird mit `"ok"` protokolliert; die letzte Zeile lautet „GESCHICHTE->VIDEO fertig“ | Ein durchgefallener Lauf sieht im Protokoll aus wie ein gelungener | Zeilen 212–276 |

Die Formate `drehbuch/1` und `plan/1` haben für diese Entscheidungen keinen Platz: Ein Grund steht als freier Text in
`begruendung`, ob er aus der Geschichte stammt oder eine Annahme ist, steht nirgends. Das ist die eigentliche Ursache dafür, dass
ein Modul das andere überschreiben konnte, ohne dass es auffiel.

---

## 3. Bestandsaufnahme aller Module

Kategorien, wie im Auftrag verlangt: **zuverlässig** (getestet, hält seine Grenzen) · **teilweise** (tut einen Teil des Nötigen)
· **fehlerhaft** (liefert nachweislich falsche Ergebnisse) · **fehlt** · **braucht Mensch** (kann kein Programm abnehmen).
Die Zahl hinter einem Modul ist die Zahl seiner Testfälle im Testinventar.

### A – Geschichte und Drehbuch

| Modul | Aktueller Zustand | Fehlende Funktionen | Qualitätsprobleme | Zielzustand | Kategorie |
|---|---|---|---|---|---|
| `studio/geschichte.py` (27 Tests, zusammen mit Drehbuch und Planung) | Wortlisten: 5 Orte, 3 Monster, 11 Bewegungen und 12 Ausdrücke der Hauptfigur, 11 Handlungen und 10 Mimiken der Monster, 13 Geräusche, 4 Wetterarten. Sätze, Szenen an Absätzen und Ortswörtern | Grammatik; Bezüge (Pronomen, „das Kind“); Raum, Richtung, Zeitfolge, Ursache; Verneinung, Absicht; Dialog, Rückblende, Perspektive; mehrere Menschen | In fünf Geschichten haben 43–94 % der Inhaltswörter eine Wirkung. Jede Richtung ist eine Annahme. Verneinungen würden ins Gegenteil verkehrt | Ereignismodell: wer tut was, wo, wohin, wann, warum – jede Angabe belegt oder gemeldet | **teilweise** – für das Ziel ungenügend |
| `studio/kern/abdeckung.py` (neu, 19 Tests) | Meldet, was im Text steht und nichts ausgelöst hat: Verneinung, Absicht, Reihenfolge, Richtung, Raumbezug, Hauptwort (Fehler); Ortsangabe, Zeit, übrige Wörter (Hinweis) | Wortarten ohne Grammatikanalyse; kein Vergleich mit Ereignislisten | Findet Auslassungen, beweist kein Verständnis; Hauptwort am Satzanfang und Verben nur als Hinweis | Prüft das künftige Textverständnis mit dessen eigenen Belegen | **zuverlässig** für diese Aufgabe (neu) |

### B – Drehbuch und Regie

| Modul | Aktueller Zustand | Fehlende Funktionen | Qualitätsprobleme | Zielzustand | Kategorie |
|---|---|---|---|---|---|
| `studio/drehbuch.py` | Format `drehbuch/1`; prüft Baubarkeit gegen den Katalog (Orte, Figuren, Gesten, Ausdrücke, Töne) | Ereignisse, Positionen, Dialoge, Licht | keine bekannt | geht im Modell `film/2` auf | **zuverlässig** für Baubarkeit |
| `studio/planung.py` | Eine Einstellung je Satz (lange Sätze geteilt), Größe nach sechs Regeln, Kamerabewegung nach Quote, Zeiten für Bewegungen und Töne | Was ist wichtig im Satz; Umgebung, Gegenstand, Detail als Ziel; Verfolgung, Pull-out; Kontinuität zwischen Einstellungen | Kamerabewegung folgt der Quote, nicht dem Inhalt | Einstellungen aus Ereignissen, Bewegung aus der Bedeutung, Stil als Rahmen | **teilweise** |
| `studio/regie.py` | Baut Schauplatz, Figuren, Bewegungen, Ausdrücke, Kamera, Töne aus dem Plan; Schritt-Töne auf gemessenen Aufsätzen; Bildausschnitt je Größe | Plätze je Figur; Auftritte; Wege über die Bühne hinaus | Dreht Richtungen still um, kürzt Wege, stellt alle Monster auf einen Platz (Abschnitt 2) | Führt nur aus, was im Modell entschieden ist; meldet, was nicht geht | **fehlerhaft** bei mehreren Figuren und wenig Platz |

### C – Figuren und Monster

| Modul | Aktueller Zustand | Fehlende Funktionen | Qualitätsprobleme | Zielzustand | Kategorie |
|---|---|---|---|---|---|
| `studio/figur.py`, `bibliothek/figuren` (26 Tests mit Monstern) | Eine Hauptfigur (Kind) als Papierpuppe mit Skelett, 5 Outfits, 14 Gesichtsausdrücke, Blick, Seitenwechsel; Fingerabdruck je Outfit | Weitere Menschen (Erwachsene, zweites Kind); Augenbewegung als eigene Animation; Ansicht von vorn oder hinten | Nur Seitenansicht – Drehen, Fallen und Blick zur Kamera sind mit diesem Rig nicht darstellbar | Figurenbibliothek mit mehreren Menschen, je mit Outfits und geprüfter Identität | **zuverlässig**, Umfang klein |
| `studio/monster.py`, `mimik.py` | 3 Monster (Mittagsfrau, Krampus, Nachtkrapp), je 3–4 Mimiken, eine Variante; Fingerabdrücke im Manifest | Weitere Monster; Varianten; Größenanpassung an die Szene | „Nah auf ein Monster mit Hörnern“ schneidet die Hörner an (offen seit Auftrag 12) | Monsterbibliothek mit Steckbrief, Gangart, Auftritt je Monster | **zuverlässig**, Umfang klein |

### D – Animation

| Modul | Aktueller Zustand | Fehlende Funktionen | Qualitätsprobleme | Zielzustand | Kategorie |
|---|---|---|---|---|---|
| `studio/bewegung.py` (33 Tests zu den Gängen) | 14 Aktionen der Hauptfigur: Stehen, Gehen (3 Arten), Rennen, Zeigen, Erschrecken, Abwehr, Ducken, Zurückweichen, Winken, Nicken, Zittern, Keuchen. Gehen mit Anlauf und Schlussschritt, Rutschen ≤ 0,3 cm | Schnelles Gehen, Schleichen, Springen, Fallen, Aufstehen, Drehen, Angreifen, Ausweichen, Auftritt, Abgang; Rennen mit Anlauf und Schluss; Übergänge zwischen Gesten | Rennen: kein Anlauf, kein Schlussschritt, Füße springen am Ende 10 cm (Auftrag 12). Zurückweichen ist eine Geste am Ort, keine Fortbewegung | Bewegungsbaukasten mit Übergangsgraph: jede Bewegung nennt, woraus und wohin sie führt | **teilweise** – Gehen zuverlässig, Rennen fehlerhaft |
| `studio/monsterbewegung.py` | Eigene Gangart je Monster (Schweben, Stampfen mit Abrollen, Hüpfen), 6 / 8 / 11 Gesten | Auftritte (aus dem Schatten, hinter etwas hervor), Angriff, Verfolgung | Monster „erscheinen“ nur durch Einblenden (3 Befunde in fünf Läufen) | wie oben, je Monster | **teilweise** |
| Interaktion zwischen Figuren | – | Verfolgen, Fliehen, Ansehen, Ausweichen, Berühren als abgestimmte Bewegung zweier Figuren | – | Ereignis „A tut etwas mit B“ wird zu zwei abgestimmten Bewegungen | **fehlt** |

### E – Raum

| Modul | Aktueller Zustand | Fehlende Funktionen | Qualitätsprobleme | Zielzustand | Kategorie |
|---|---|---|---|---|---|
| Raumplanung (Stellprobe) | Je Schauplatz ein fester Platz für die Hauptfigur und einer für Monster; Bühne ±2,3 m; Abstand 0,9 m Mitte zu Mitte beim Gehen und Stampfen | Platz je Figur über die Zeit; Körperbreite; Tiefe; Hindernisse; Auftrittsorte; Bewegungsraum vor dem Bau prüfen; Bühne, die mit der Figur mitläuft | Zwei Monster am selben Platz; Figuren berühren sich bei 0,9 m (Kästen bis 97 % überdeckt) | Stellprobe im Modell: Position, Blickrichtung und Tiefe jeder Figur zu jedem Zeitpunkt, aus den Raumangaben des Textes | **fehlt** |
| `qa/figurenabstand.py` (Teil von 19 Tests) | Misst an der Vermessung, ob Figuren ineinander stehen oder sich berühren | Wirklicher Umriss statt Kasten | – | Prüfschritt der Pipeline (in der neuen Steuerung schon angebunden) | **zuverlässig** als Messwerkzeug |

### F – Kamera und Film

| Modul | Aktueller Zustand | Fehlende Funktionen | Qualitätsprobleme | Zielzustand | Kategorie |
|---|---|---|---|---|---|
| `studio/kamera.py` | Rig, Einstellung, Halten mit Zoom und Schwenk, Sprung, Wackler; 10 Presets (auch Pull-out, Verfolgung, Schock) | Schärfeplanung (bei flachen Ebenen kaum nötig) | Im Bau exakt: geplantes und gebautes Push-in-Tempo stimmen auf 0,1 %/s überein (gemessen) | bleibt | **zuverlässig** |
| Kameraplanung (in `planung.py`) | Totale, Halbtotale, Halbnah, Nah; statisch, Push-in, Schwenk | Detail; Pull-out, Verfolgung, Schock werden nie gewählt, obwohl es die Presets gibt; Perspektivwechsel; Komposition | siehe B | siehe B | **teilweise** |
| `qa/videometrik.py` (22 Clips) | Misst Kamerabewegung im fertigen Video; 21 von 22 Clips richtig | Bewegte Figur, die das Bild füllt | Falscher Kamerasprung bei bildfüllender Figur (bekannte Grenze) | Abgleich Plan – Bau – Video als Tor | **zuverlässig** mit einer bekannten Grenze |

### G – Umgebung und Licht

| Modul | Aktueller Zustand | Fehlende Funktionen | Qualitätsprobleme | Zielzustand | Kategorie |
|---|---|---|---|---|---|
| `studio/schauplatz.py` (25 Tests zu den Fingerabdrücken) | 5 Schauplätze (Dorfstraße, Kornfeld, Winterhof, Gasse, Kinderzimmer), Stufen der Eigenbewegung, 4 Wetterarten | Innenräume außer dem Kinderzimmer; Wechsel außen – innen; Nebel, Rauch, Wind, fernes Gewitter als eigene Ereignisse; Wetterwechsel in der Szene | Nebel ist im Standard „voll“ nicht sichtbar bewegt (0,0 %); die sichtbare Probe ist nicht freigegeben | Umgebungsplan je Szene aus dem Text; Effekte als Ereignisse mit Zeitpunkt | **teilweise** |
| `studio/kulisse.py`, `leben.py`, `material.py` | Bausteine: Himmel, Wolken, Regen, Schnee, Rauch, Blätter, Flackern, Böen, Blitz | Planung, die sie nach dem Text einsetzt | – | Bausteine bleiben | **zuverlässig** als Bausteine |
| `studio/licht.py` | Lichtstimmung, Lampen, Lichtkegel, Bodenschatten – fest im Schauplatz verbaut | Lichtplanung (Tageszeit, Quelle, Veränderung); Schattenrichtung | „abends“ im Text hat keine Wirkung | Lichtplan im Modell, Abgleich mit dem Bau | **teilweise** – Planung fehlt |

### H – Ton

| Modul | Aktueller Zustand | Fehlende Funktionen | Qualitätsprobleme | Zielzustand | Kategorie |
|---|---|---|---|---|---|
| `werkzeuge/stimme_piper.py` | Eine Erzählstimme (Piper „Thorsten“), Satz für Satz, Wortzeiten per Spracherkennung nachgemessen | Dialog, mehrere Stimmen, Betonung nach Inhalt | Klang nie von einem Menschen gehört | Erzähler und Rollenstimmen, Regie der Sprechweise | **teilweise**, **braucht Mensch** |
| `werkzeuge/tonmischung.py` | 16 berechnete Geräusche, Atmo je Ort, Musikbett mit Spannungskurve, Mischung auf −16,4 LUFS | Geräusche für neue Bewegungen und Wetter; Musik mit Verlauf; Stille als Gestaltung | Geräusche aus Formeln, nicht aus Aufnahmen; Güte ungeprüft | Tonereignisse aus dem Ereignismodell, nicht aus Wortlisten | **teilweise**, **braucht Mensch** |
| `qa/audiometrik.py`, `tonsync.py`, `verstaendlichkeit.py`, Regel `kontakt_ton` | Lautheit, Spitze, Stimme über Begleitung; jedes Geräusch vorhanden; Schritt-Töne am Fußkontakt | Negativtests für Lautheit und Pegel; Prüfung von Geräuschen ohne Fußkontakt | – | Tor vor dem Export; Hörprüfung als eigener Schritt | **zuverlässig** für Schritt-Töne, sonst **teilweise** |

### I – Rendern und Export

| Modul | Aktueller Zustand | Fehlende Funktionen | Qualitätsprobleme | Zielzustand | Kategorie |
|---|---|---|---|---|---|
| `studio/render.py`, `werkzeuge/zusammenbau.py` | EEVEE auf der CPU, 4 Qualitätsstufen; H.264, 30 Bilder/s, Untertitel mit Karaoke-Farbe, Abblenden. Zwei 30-s-Filme und Testsequenzen bis 15 s | Wiederaufsetzen nach Abbruch; nur Geändertes neu rendern; Szenen nebeneinander rendern | 4,4–8,8 s je Bild: ein Film von 175 s braucht 6,5–13 Stunden | Rendern in Abschnitten mit Prüfsummen, Wiederaufsetzen, Zeitplan | **zuverlässig** für kurze Filme |
| `qa/bildfolge_pruefen.py` | Prüft die Bildfolge auf Lücken und Schwarzbilder | **Kein Selbsttest mit eingebautem Fehler** | – | Tor nach dem Rendern, mit Negativtests | **teilweise** – ungetestetes Prüfwerkzeug |

### Q – Qualität und Steuerung

| Modul | Aktueller Zustand | Fehlende Funktionen | Qualitätsprobleme | Zielzustand | Kategorie |
|---|---|---|---|---|---|
| `studio/pruefung.py` (31 Tests) | Szenenprüfung in Blender: Namen, Materialien, Figuren, Monster, Schweben, Bewegung, Kamera, Bildaufbau, Licht, Flimmern, Technik | – | Ihre Hinweise wurden von der Kette verworfen. Ein Hinweis widerspricht der Regie: Füße in der Totale bei 87–97 % der Bildhöhe, erlaubt sind 78 % | bleibt; Befunde im einheitlichen Format | **zuverlässig** |
| `qa/szene_vermessen.py`, `qa/videoanalyse.py` (80 Tests zusammen mit den Prüfwerkzeugen) | Vermessung jedes Bildes; 26 Regeln zu Bildausschnitt, Bewegung, Ton | Prüfungen, die den Text kennen | – | bleibt | **zuverlässig** |
| `studio/selbstkorrektur.py` (29 Tests) | Korrigiert den Bildausschnitt, misst erneut, nimmt Verschlechterungen zurück, kein Pendeln, meldet Unlösbares | Korrektur von Bewegung, Raum, Ton, Text | Kennt keine Ursachen, nur Befunde | Korrektur nach Ursache in dem Modul, das sie verursacht hat | **zuverlässig** für den Bildausschnitt |
| `qa/stilvergleich.py` (Endabnahme) | Vergleicht Kennzahlen des Videos mit den Referenzbereichen | Menschliche Abnahme als Schritt | Referenzbereiche stammen vom alten Messverfahren (V14 offen) | Endabnahme = Programm **und** dokumentierte Sicht- und Hörprüfung | **teilweise** |
| `skripte/13_geschichte_zu_video.py` (alte Kette) | 14 Schritte von der Geschichte bis zum Testvideo | Tore zwischen den Schritten | Meldet „ok“ und „fertig“ unabhängig vom Ergebnis; verwirft Hinweise | wird von der Steuerung abgelöst, sobald diese alle Schritte kann – erst nach deiner Freigabe | **teilweise** |
| `studio/kern/` (neu, 115 + 25 Tests) | Einheitliches Modell `film/2`, Entscheidungsregister, einheitliche Befunde, Protokoll mit festen Zuständen, Steuerung der Schritte 1–12 und 20 | Schritte 13–19; Korrektur nach Ursache | Entwicklungsbereich, kein Standard | Rückgrat der ganzen Produktion | **zuverlässig** für das, was es tut (neu) |
| Sicht- und Hörprüfung durch einen Menschen | Hörpaket aus Auftrag 11 liegt bereit; nie durchgeführt | Ablauf, Protokoll, Rückweg der Befunde ins System | Kein Bild und kein Ton dieses Studios wurde je von einem Menschen abgenommen | Eigener Schritt mit Protokoll; ohne ihn kein „fertig“ | **fehlt**, **braucht Mensch** |

**Zusammengefasst nach Kategorie** (30 Zeilen der Tabellen oben): zuverlässig 14 · teilweise 12 · fehlerhaft 1 · fehlt 3.
Die zuverlässigen Teile sind Bausteine und Prüfwerkzeuge; alles, was aus einer Geschichte Entscheidungen macht, ist „teilweise“
oder schlechter.

---

## 4. Was dieser Auftrag neu gefunden hat

Die neue Steuerung hat fünf Geschichten durchlaufen (A, B, C aus Auftrag 12, die Testsequenz aus Auftrag 11 und die zwei
Beispielsätze aus dem Master-Auftrag). Neu gegenüber Auftrag 12:

| Nr. | Fund | Beleg |
|---|---|---|
| N1 | Die alte Kette protokolliert jeden Schritt als „ok“ und endet mit „fertig“, auch wenn die Prüfung durchgefallen ist | `skripte/13`, Zeilen 212–276; Geschichte A: Bildanalyse „durchgefallen“, Protokoll durchgehend „ok“ |
| N2 | Die alte Kette verwirft die Hinweise der Szenenprüfung | 12 Hinweise in fünf Läufen, die bisher in keinem Bericht standen |
| N3 | Regie und Szenenprüfung widersprechen sich: Die Regie stellt die Füße in der Totale 10 % über den unteren Bildrand, die Szenenprüfung verlangt höchstens 78 % der Bildhöhe (über dem Untertitelband) | in allen fünf Läufen, Füße bei 87–97 % |
| N4 | „Flimmergefahr“: Teile zweier Monster und Nebel/Regen liegen in gleicher Tiefe übereinander | Geschichte C (Krampus und Nachtkrapp), Geschichte B (Nebel und Regen) |
| N5 | Die Regie hat in 3 von 5 Läufen die Gehrichtung umgedreht, ohne es zu vermerken | Befund `bewegung.richtung`: geplant rechts, gebaut links |
| N6 | „Rennen auf der Stelle“ hat eine messbare Ursache – und eine Vorgeschichte: Die Figur startet 0,34 m vor dem Bühnenrand, weil die Regie sie vorher 1,36 m in die Gegenrichtung gehen ließ. Umgedreht hat sie die Richtung wegen des Platzes des Krampus – der zu diesem Zeitpunkt noch gar nicht im Bild war | Geschichte A: 0,34 m von 2,80 m; Beispielsätze: 1,70 m von 5,60 m (30 %). Laut Code zählt die Regie für den Abstand jede Figur der Szene, auch eine noch unsichtbare (`regie.py`, Zeilen 192–197) |
| N7 | `qa/bildfolge_pruefen.py` hat keinen Selbsttest; Lautheit und Spitzenpegel haben keinen Testfall mit eingebautem Fehler | gefunden beim Aufstellen der Qualitätsmatrix |
| N8 | In dieser Umgebung ist kein Werkzeug zur Grammatikanalyse installiert (spaCy, Stanza, NLTK, HanTa, simplemma fehlen) | Import-Probe |
| N9 | Die Beispielsätze des Master-Auftrags versteht die Textanalyse zur Hälfte (5 von 10 Inhaltswörtern); dass die Figur nach links rennt, ist Zufall | `projekte/test_d_beispielsatz` |

---

## 5. Zielarchitektur

### 5.1 Grundsätze

1. **Ein Modell.** Der ganze Film steht in einem Dokument (`film/2`). Jedes System liest und schreibt nur seine Abschnitte.
2. **Jede Entscheidung hat eine Herkunft.** `text` und `vorgabe` sind geschützt; `annahme`, `stil`, `regel`, `korrektur` dürfen
   geändert werden, aber nur mit Eintrag. Was ein System nicht umsetzen kann, meldet es – es entscheidet nicht um.
3. **Jede Übergabe wird gemessen.** Nach jedem Schritt vergleicht ein Tor Soll und Ist.
4. **Das Urteil wird berechnet.** Zustände kommen aus einer festen Liste; „fertig“ kann nur ein Mensch sagen.
5. **Ausführen und Entscheiden sind getrennt.** Regie, Render und Tonmischung führen aus. Entschieden wird davor, im Modell.
6. **Bestehendes bleibt.** Bibliotheken, Kamera-Rig, Gang, Vermessung und Bildanalyse werden weiterverwendet. Neu entsteht, was fehlt.

### 5.2 Die Systeme und ihre Abschnitte im Modell

```
                              ┌────────────────────────── Q  Fundament: Modell film/2 · Entscheidungsregister ───────────────────────────┐
                              │                               Befunde · Protokoll · Steuerung · Tore                                       │
 Geschichte ─► A Verständnis ─► B Drehbuch/Regie ─► C Figuren ─► E Raum ─► D Animation ─► F Kamera ─► G Umgebung/Licht ─► H Ton ─► I Render ─► Video
                 quelle          szenen, beats       figuren     stellprobe  bewegungen    einstellungen  umgebung, licht    ton       ausgabe
                 verstaendnis    einstellungen                                                                                         
                              └────────────── nach jedem Schritt ein Tor; Befunde gehen mit Ursache an das verursachende System zurück ───┘
```

| System | Liest | Schreibt | Stand | Kommt in |
|---|---|---|---|---|
| **A Geschichte** | `quelle` | `verstaendnis`: Wesen, Orte, Ereignisse (wer, was, wo, wohin, wann, warum, verneint, beabsichtigt), Belege | Wortlisten vorhanden, Ereignismodell fehlt | Arbeitspaket 2 |
| **B Drehbuch und Regie** | `verstaendnis` | `szenen`, `beats`, erste `einstellungen` – was ist in jedem Satz wichtig | einfache Regeln vorhanden | Arbeitspakete 2 und 5 |
| **C Figuren** | `verstaendnis.wesen` | `figuren`: Vorlage, Outfit, Variante, Maße, Fingerabdruck | eine Hauptfigur, drei Monster | Arbeitspaket 9 |
| **E Raum** | `verstaendnis` (Raumbezüge), `figuren` (Maße), Schauplatz | `stellprobe`: Position, Tiefe, Blickrichtung je Figur über die Zeit | fehlt | Arbeitspaket 3 |
| **D Animation** | `stellprobe`, Ereignisse | `bewegungen` mit Anfang, Hauptteil, Abschluss und Übergang | Gehen gut, Rest lückenhaft | Arbeitspaket 4 |
| **F Kamera** | Ereignisse, `stellprobe`, `bewegungen` | `einstellungen`: Ziel (Figur, Umgebung, Gegenstand), Größe, Bewegung, Übergang | Rig gut, Planung einfach | Arbeitspaket 5 |
| **G Umgebung und Licht** | Ereignisse (Wetter, Tageszeit, Quelle) | `umgebung`: Wetter und Effekte als Ereignisse mit Zeitpunkt; `licht` | Bausteine gut, Planung fehlt | Arbeitspaket 6 |
| **H Ton** | Ereignisse, gemessene Kontakte, `umgebung` | `ton`: Sprache, Geräusche, Atmo, Musik, Pausen | Schritt-Töne gut, Rest einfach | Arbeitspaket 7 |
| **I Rendern und Export** | alles | Bilder, Video, Prüfsummen | vorhanden, langsam | Arbeitspaket 8 |
| **Q Fundament** | alles | `entscheidungen`, `ist`, `befunde`, Protokoll | Schritte 1–12 und 20 umgesetzt | Arbeitspakete 1 und 8 |

### 5.3 Das Datenmodell `film/2` (umgesetzt in `studio/kern/modell.py`)

| Abschnitt | Inhalt | Stand |
|---|---|---|
| `quelle` | Text, Sätze mit Kennung | umgesetzt |
| `verstaendnis` | Verfahren, Belege (welches Wort hat welche Entscheidung ausgelöst), Abdeckung. Künftig: Wesen, Orte, Ereignisse | Belege und Abdeckung umgesetzt; Ereignisse in Arbeitspaket 2 |
| `figuren` | Rolle → Art, Vorlage, Outfit, Variante, Höhe, Soll-Fingerabdruck | umgesetzt |
| `szenen[].beats` | Satz, Bildbereich, Dauer | umgesetzt |
| `szenen[].bewegungen` | Figur, Art, Name, Richtung, Bildbereich | umgesetzt; Anfang/Abschluss/Übergang in Arbeitspaket 4 |
| `szenen[].stellprobe` | Position je Figur über die Zeit | **noch nicht vorhanden** – Arbeitspaket 3 |
| `szenen[].einstellungen` | Größe, Ziel, Bewegung, Tempo, Grund | umgesetzt |
| `szenen[].umgebung` | Stufe der Eigenbewegung, Wetter | umgesetzt; Effekte als Ereignisse und Licht in Arbeitspaket 6 |
| `szenen[].ton` | geplante Töne | umgesetzt; Sprache, Musik, Pausen in Arbeitspaket 7 |
| `entscheidungen` | Modul, Pfad, Wert, Herkunft, Grund, Satz, ersetzt | umgesetzt |
| `ist` | gemessener Weg, Richtung, Kamerabewegung je Einstellung | umgesetzt |
| `befunde` | alle Befunde im einheitlichen Format | umgesetzt |

Die alten Formate bleiben gültig: `studio/kern/altformat.py` übersetzt in beide Richtungen verlustfrei (geprüft an allen sechs
vorhandenen Projekten), damit die unveränderte Regie weiter baut.

### 5.4 Qualität als Teil des Systems

- **Vor dem Bau** (ohne Blender, Sekunden): Lückenprüfung des Textverständnisses, Baubarkeit, Struktur des Modells, Plätze,
  Kamera zum Inhalt, Auftritte.
- **Nach dem Bau, vor dem Rendern** (Blender, rund eine Minute je Szene): Szenenprüfung, Bildanalyse der Vermessung, Soll-Ist von
  Bewegung, Richtung, Kamera und Ton, Figurenabstand.
- **Nach dem Rendern** (alte Kette, noch nicht angebunden): Bildfolge, Kameramessung am Video, Tonmessung, Verständlichkeit, Endabnahme.
- **Mensch:** Sicht- und Hörprüfung als eigener Schritt. Ohne ihn bleibt jedes Urteil bei „technisch bestanden“.

Selbstkorrektur im Zielbild: Jeder Befund nennt Regel, Ort, Messwert und **Ursache**. Die Korrektur geschieht in dem System, das
die Ursache gesetzt hat (ein zu kurzer Weg ist eine Sache des Raums, nicht der Kamera), über `modell.aendere()` – also sichtbar im
Register, mit Rückweg. Geschützte Entscheidungen bleiben unangetastet. Heute korrigiert nur die Kamera ihren Ausschnitt.

---

## 6. Technische Risiken

| Nr. | Risiko | Bedeutung | Umgang |
|---|---|---|---|
| R1 | **Textverständnis ohne Grammatikwerkzeug.** Wortlisten reichen nachweislich nicht. Eine Grammatikanalyse braucht entweder eine eigene Regelgrammatik (viel Arbeit, begrenzt), ein fertiges Sprachmodell für Satzbau (spaCy oder Stanza – hier nicht installiert, Installation ungeprüft) oder ein großes Sprachmodell über eine Schnittstelle (versteht am meisten, ist aber nicht wiederholbar und kostet je Lauf) | hoch – alles Weitere hängt davon ab | Entscheidung in Arbeitspaket 2, **braucht deine Freigabe** (Abschnitt 7). Gleich welches Verfahren: Die Lückenprüfung und von Hand geschriebene Ereignislisten messen es |
| R2 | **Rendern ohne Grafikkarte.** 4,4–8,8 s je Bild; 175 s Film = 6,5–13 Stunden. Die Arbeitsumgebung wird nach längerer Untätigkeit zurückgesetzt | hoch für lange Filme | Rendern in Abschnitten mit Prüfsummen und Wiederaufsetzen (Arbeitspaket 8); bis dahin nur kurze Proben |
| R3 | **Kein Mensch in der Schleife.** Kein Bild, kein Ton wurde je abgenommen. Messwerte belegen Fehlerfreiheit, nicht Wirkung | hoch – „professionell“ ist nicht messbar | Sicht- und Hörprüfung früh einführen, an kurzen Clips |
| R4 | **Grenzen der Papierpuppe.** Nur Seitenansicht; kein Drehen in die Tiefe; Fallen und Aufstehen brauchen neue Posen oder Teile | mittel – begrenzt den Bewegungsbaukasten | Je Bewegung zuerst prüfen, ob das Rig sie hergibt; sonst Vorschlag zur Erweiterung der Bibliothek (braucht Freigabe) |
| R5 | **Enge Bühne im Hochformat.** ±2,3 m; Flucht und Verfolgung passen nicht hinein | hoch für Geschichte A | Bühne, die mit der Figur mitläuft (Kamerafahrt und wiederholte Kulisse), in Arbeitspaket 3 |
| R6 | **Widersprüchliche eigene Regeln** (N3) und Referenzbereiche vom alten Messverfahren (V14) | mittel | Vorschläge V21 und V14; nichts davon eigenmächtig geändert |
| R7 | **Zwei Ketten nebeneinander** (alte Kette, neue Steuerung) | mittel – sie könnten auseinanderlaufen | Ein Test vergleicht bei jedem Testlauf ihre Ergebnisse; die alte Kette wird erst nach deiner Freigabe abgelöst |
| R8 | **Ton aus Formeln, eine Stimme** | mittel – Obergrenze der Klanggüte | Hörprüfung entscheidet, ob Aufnahmen oder eine andere Stimme nötig sind |
| R9 | **Wenige, kurze Testgeschichten.** Fünf Geschichten, höchstens 17 s | hoch – Verallgemeinerung unbewiesen | Zwölf und mehr Geschichten mit Ereignislisten; Geschichten werden nie angepasst, um zu bestehen |
| R10 | **Schwellen sind gesetzt, nicht kalibriert** (50 %, 80 %, 20 % in der Soll-Ist-Prüfung) | niedrig | als „vorläufig“ gekennzeichnet; Kalibrierung an Clips mit menschlichem Urteil |

---

## 7. Entscheidungen, die deine Freigabe brauchen

Keine davon ist getroffen. Unverändert offen sind V1–V11 und V14–V20 aus den Berichten 13 und 14 (V12 und V13 sind seit
Auftrag 12 als Standard a12 umgesetzt – falls das nicht als Freigabe gemeint war, stelle ich zurück). Neu:

| Nr. | Entscheidung | Warum sie ansteht |
|---|---|---|
| V21 | Widerspruch N3 auflösen: Füße in der Totale höher stellen (Regie-Standard ändern) oder die Regel der Szenenprüfung anpassen | Zwei eigene Regeln widersprechen sich in jedem Lauf |
| V22 | Verfahren für das Textverständnis (Risiko R1): eigene Regeln, Satzbau-Modell oder großes Sprachmodell | Grundlage von Arbeitspaket 2; betrifft Kosten, Wiederholbarkeit und eine neue Abhängigkeit |
| V23 | Die neue Steuerung zum Standardweg machen und die alte Kette ablösen – frühestens, wenn sie alle 20 Schritte kann | Änderung des Produktionswegs |
| V24 | Die Regie erhält eine neue Option „Positionen aus dem Modell“ (Standard bleibt aus) | Arbeitspaket 3 braucht eine Regie, die ausführt statt entscheidet |
| V25 | Erweiterung der Figurenbibliothek (weitere Menschen, Posen für Fallen und Drehen) | Änderung an freizugebenden Bibliotheken |
