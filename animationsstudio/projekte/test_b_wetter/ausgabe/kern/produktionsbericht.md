# Produktionsbericht – test_b_wetter

Lauf vom 2026-11-29 20:19:59 auf dem Stand `d5cd5ff` · studio/kern (Auftrag 13, Arbeitspaket 1 – Entwicklungsbereich)

**Gesamturteil: nicht bestanden** – 1 Fehler, 13 Hinweise.

Das Urteil ist aus den Zustaenden der Schritte berechnet. Gerendert wurde nichts; Bild und Ton hat kein Mensch geprueft.

## Schritte

| Nr | Schritt | System | Stand des Moduls | Zustand in diesem Lauf | Fehler | Hinweise | s |
|---|---|---|---|---|---|---|---|
| 1 | Geschichte eingeben | A | vorhanden | **bestanden** | 0 | 0 | 0.0 |
| 2 | Geschichte analysieren | A | teilweise | **nicht bestanden** | 1 | 8 | 0.0 |
| 3 | Inhalt und Szenen strukturieren | A | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 4 | Drehbuch erstellen | B | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 5 | Figuren auswaehlen | C | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 6 | Figurenpositionen planen | E | fehlt | **nicht vorhanden** | 0 | 0 | 0.0 |
| 7 | Bewegungen planen | D | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 8 | Kamera planen | F | teilweise | **bestanden mit Hinweisen** | 0 | 2 | 0.0 |
| 9 | Umgebung und Licht planen | G | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 10 | Audio planen | H | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 11 | Alle Szenen auf Fehler pruefen | Q | vorhanden | **bestanden** | 0 | 0 | 0.0 |
| 12 | Animation erstellen | D | teilweise | **bestanden mit Hinweisen** | 0 | 3 | 26.4 |
| 13 | Audio erstellen und synchronisieren | H | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 14 | Video rendern | I | vorhanden | **gesperrt** – Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers | 0 | 0 | 0.0 |
| 15 | Video analysieren | I | vorhanden | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 16 | Fehler korrigieren | Q | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 17 | Erneut pruefen | Q | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 18 | Endabnahme | Q | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 19 | Export | I | vorhanden | **gesperrt** – Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers | 0 | 0 | 0.0 |
| 20 | Produktionsbericht | Q | vorhanden | **bestanden** | 0 | 0 | 0.0 |

## Befunde

### Fehler (1)

| Kennung | Schritt | System | Regel | Wo | Befund | Ursache |
|---|---|---|---|---|---|---|
| B0008 | 2 | A Geschichte und Drehbuch | `geschichte.hauptwort_ungenutzt` | sz02 · s04 | Hauptwort ohne Wirkung: Nebel – ein Wesen, Gegenstand oder Ereignis der Geschichte kommt im Film nicht vor („Dichter Nebel zog über das Pflaster, und in der Ferne grollte ein Gewitter.“) |  |

### Hinweise (13)

| Kennung | Schritt | System | Regel | Wo | Befund | Ursache |
|---|---|---|---|---|---|---|
| B0001 | 2 | A Geschichte und Drehbuch | `geschichte.inhalt_ungenutzt` | sz01 · s01 | ohne Wirkung: stand, verschneiten („Lena stand im verschneiten Hof vor dem Stall.“) |  |
| B0002 | 2 | A Geschichte und Drehbuch | `geschichte.satz_ohne_wirkung` | sz01 · s01 | der Satz loest ausser Sprechtext und Einstellung nichts aus: „Lena stand im verschneiten Hof vor dem Stall.“ |  |
| B0003 | 2 | A Geschichte und Drehbuch | `geschichte.inhalt_ungenutzt` | sz01 · s02 | ohne Wirkung: heulte, fiel, dichter („Der Wind heulte, und der Schnee fiel immer dichter.“) |  |
| B0004 | 2 | A Geschichte und Drehbuch | `geschichte.zeitangabe` | sz02 · s03 | Zeit- oder Ursachenwort 'Später' nicht ausgewertet – gezeigt wird die Reihenfolge des Textes |  |
| B0005 | 2 | A Geschichte und Drehbuch | `geschichte.inhalt_ungenutzt` | sz02 · s03 | ohne Wirkung: dunkle („Später ging Lena durch die dunkle Gasse.“) |  |
| B0006 | 2 | A Geschichte und Drehbuch | `geschichte.ortsangabe` | sz02 · s04 | Ortsangabe „über das Pflaster“ hat keine Entscheidung ausgeloest („Dichter Nebel zog über das Pflaster, und in der Ferne grollte ein Gewitter.“) |  |
| B0007 | 2 | A Geschichte und Drehbuch | `geschichte.ortsangabe` | sz02 · s04 | Ortsangabe „in der Ferne“ hat keine Entscheidung ausgeloest („Dichter Nebel zog über das Pflaster, und in der Ferne grollte ein Gewitter.“) |  |
| B0009 | 2 | A Geschichte und Drehbuch | `geschichte.inhalt_ungenutzt` | sz02 · s04 | ohne Wirkung: Dichter, zog, grollte („Dichter Nebel zog über das Pflaster, und in der Ferne grollte ein Gewitter.“) |  |
| B0010 | 8 | F Kamera und Film | `kamera.umgebungssatz` | sz01 · s02 · E2 | Einstellung 2 (halbnah auf kind): der Satz „Der Wind heulte, und der Schnee fiel immer dichter.“ loest fuer keine Figur etwas aus – beschreibt er die Umgebung, zeigt die Kamera sie nicht | studio/planung._groesse(): ohne Aktion gilt die Grundregel 'halbnah' |
| B0011 | 8 | F Kamera und Film | `kamera.umgebungssatz` | sz02 · s04 · E2 | Einstellung 2 (halbnah auf kind): der Satz „Dichter Nebel zog über das Pflaster, und in der Ferne grollte ein Gewitter.“ loest fuer keine Figur etwas aus – beschreibt er die Umgebung, zeigt die Kamera sie nicht | studio/planung._groesse(): ohne Aktion gilt die Grundregel 'halbnah' |
| B0012 | 12 | C Figuren und Monster | `szene.warnung` | sz01 | Bildaufbau (Gesichter frei von Schrift): RG_Erzaehler: Fuesse bei 88 % der Bildhoehe (rund 112 Bilder, z. B. Bild 112) – in der Totale sollen sie ueber dem Untertitelband stehen (hoechstens 78 %) |  |
| B0013 | 12 | C Figuren und Monster | `szene.warnung` | sz02 | Bildaufbau (Gesichter frei von Schrift): RG_Erzaehler: Fuesse bei 87 % der Bildhoehe (rund 89 Bilder, z. B. Bild 231) – in der Totale sollen sie ueber dem Untertitelband stehen (hoechstens 78 %) |  |
| B0014 | 12 | C Figuren und Monster | `szene.warnung` | sz02 | Flimmergefahr: 'FX_Nebel_Gasse1' und 'FX_Regen_W1' liegen in gleicher Tiefe uebereinander (Abstand 0.0 mm) – Flimmergefahr |  |

## Entscheidungen

23 gueltige Entscheidungen: 5 text, 4 annahme, 4 stil, 8 regel, 2 korrektur.

**Annahmen** – das stand nicht im Text, das Studio hat einen Standard gewaehlt:

| Feld | Wert | Modul | Grund |
|---|---|---|---|
| `figuren.kind.outfit` | klassik | geschichte | Tabelle Outfit je Ort (erster Ort der Geschichte) |
| `szenen[sz01].umgebung.lebendig` | voll | produktion | Stufe der Umgebungsbewegung: Drehbuch (geschichte.py traegt immer 'voll' ein) |
| `szenen[sz02].umgebung.lebendig` | voll | produktion | Stufe der Umgebungsbewegung: Drehbuch (geschichte.py traegt immer 'voll' ein) |
| `szenen[sz02].bewegungen[m01].richtung` | rechts | geschichte | studio/geschichte.py liest keine Richtung aus dem Text: Gehen immer nach rechts, Rennen nach links, sobald ein Monster da ist, Monster bewegen sich immer nach links |

## Textabdeckung

9 von 21 Inhaltswoertern haben eine Entscheidung ausgeloest (43%). Anteil der Inhaltswoerter, die irgendeine Entscheidung ausgeloest haben – eine Untergrenze fuer Auslassungen, kein Mass fuer Verstaendnis.

| Satz | Text | ohne Wirkung |
|---|---|---|
| s01 | Lena stand im verschneiten Hof vor dem Stall. | stand, verschneiten |
| s02 | Der Wind heulte, und der Schnee fiel immer dichter. | heulte, fiel, dichter |
| s03 | Später ging Lena durch die dunkle Gasse. | dunkle |
| s04 | Dichter Nebel zog über das Pflaster, und in der Ferne grollte ein Gewitter. | Dichter, Nebel, zog, Pflaster, Ferne, grollte |

## Soll und Ist der Fortbewegungen

| Szene | Bewegung | Figur | Art | Richtung Soll | Richtung Ist | Weg gebaut | natuerlicher Weg | frei bis Buehnenrand |
|---|---|---|---|---|---|---|---|---|
| sz02 | m01 | kind | gehen | rechts | rechts | 0.81 m | 0.8145 m | 3.00 m |

## Nicht geprueft

- Kein Bild wurde gerendert: alle Aussagen ueber das Bild stammen aus der Vermessung der gebauten Szene, nicht aus Bildpunkten.
- Der Ton wurde nicht gemischt; die Stimme hat niemand angehoert.
- Ob der Film die Geschichte verstaendlich erzaehlt und gut aussieht, kann nur ein Mensch am fertigen Video beurteilen (Sichtpruefung: ausstehend, Hoerpruefung: ausstehend).
