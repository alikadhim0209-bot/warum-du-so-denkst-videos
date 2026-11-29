# Produktionsbericht – test_c_zwei_monster

Lauf vom 2026-11-29 20:20:25 auf dem Stand `d5cd5ff` · studio/kern (Auftrag 13, Arbeitspaket 1 – Entwicklungsbereich)

**Gesamturteil: nicht bestanden** – 4 Fehler, 24 Hinweise.

Das Urteil ist aus den Zustaenden der Schritte berechnet. Gerendert wurde nichts; Bild und Ton hat kein Mensch geprueft.

## Schritte

| Nr | Schritt | System | Stand des Moduls | Zustand in diesem Lauf | Fehler | Hinweise | s |
|---|---|---|---|---|---|---|---|
| 1 | Geschichte eingeben | A | vorhanden | **bestanden** | 0 | 0 | 0.0 |
| 2 | Geschichte analysieren | A | teilweise | **nicht bestanden** | 3 | 2 | 0.0 |
| 3 | Inhalt und Szenen strukturieren | A | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 4 | Drehbuch erstellen | B | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 5 | Figuren auswaehlen | C | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 6 | Figurenpositionen planen | E | fehlt | **nicht bestanden** | 1 | 0 | 0.0 |
| 7 | Bewegungen planen | D | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 8 | Kamera planen | F | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 9 | Umgebung und Licht planen | G | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 10 | Audio planen | H | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 11 | Alle Szenen auf Fehler pruefen | Q | vorhanden | **bestanden mit Hinweisen** | 0 | 1 | 0.0 |
| 12 | Animation erstellen | D | teilweise | **bestanden mit Hinweisen** | 0 | 21 | 167.1 |
| 13 | Audio erstellen und synchronisieren | H | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 14 | Video rendern | I | vorhanden | **gesperrt** – Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers | 0 | 0 | 0.0 |
| 15 | Video analysieren | I | vorhanden | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 16 | Fehler korrigieren | Q | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 17 | Erneut pruefen | Q | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 18 | Endabnahme | Q | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 19 | Export | I | vorhanden | **gesperrt** – Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers | 0 | 0 | 0.0 |
| 20 | Produktionsbericht | Q | vorhanden | **bestanden** | 0 | 0 | 0.0 |

## Befunde

### Fehler (4)

| Kennung | Schritt | System | Regel | Wo | Befund | Ursache |
|---|---|---|---|---|---|---|
| B0002 | 2 | A Geschichte und Drehbuch | `geschichte.raumbezug` | sz01 · s02 | raeumliche Beziehung „Vor ihm“ zwischen Figuren hat keine Entscheidung ausgeloest („Vor ihm stampfte der Krampus heran und rasselte mit der Kette.“) |  |
| B0003 | 2 | A Geschichte und Drehbuch | `geschichte.richtung` | sz01 · s02 | Richtungsangabe 'heran' hat keine Entscheidung ausgeloest („Vor ihm stampfte der Krampus heran und rasselte mit der Kette.“) – die Richtung von krampus:bewegen ist eine Annahme |  |
| B0004 | 2 | A Geschichte und Drehbuch | `geschichte.raumbezug` | sz01 · s04 | raeumliche Beziehung „hinter ihm“ zwischen Figuren hat keine Entscheidung ausgeloest („Da flatterte hinter ihm der Nachtkrapp auf die Mauer und starrte ihn an.“) |  |
| B0006 | 6 | E Raum | `raum.plaetze` | sz01 | 2 Monster (krampus, nachtkrapp) in einer Szene, der Schauplatz 'gasse_nacht' hat 1 Platz fuer Monster | studio/regie.baue_szene() stellt jedes Monster auf info['monster_x']; eine Stellprobe (Platz je Figur) gibt es noch nicht |

### Hinweise (24)

| Kennung | Schritt | System | Regel | Wo | Befund | Ursache |
|---|---|---|---|---|---|---|
| B0001 | 2 | A Geschichte und Drehbuch | `geschichte.inhalt_ungenutzt` | sz01 · s01 | ohne Wirkung: enge („Tom ging durch die enge Gasse.“) |  |
| B0005 | 2 | A Geschichte und Drehbuch | `geschichte.zeitangabe` | sz01 · s04 | Zeit- oder Ursachenwort 'Da' nicht ausgewertet – gezeigt wird die Reihenfolge des Textes |  |
| B0007 | 11 | D Animation | `animation.auftritt_fehlt` | sz01 · s04 · nachtkrapp | nachtkrapp erscheint ohne Auftrittsbewegung – die Figur wird im Bild 272 eingeblendet | es gibt keine Auftritts-Animation; 'erscheinen' schaltet nur die Sichtbarkeit |
| B0008 | 12 | D Animation | `bild.ruck` | sz01 · krampus · 3.6–3.63 s | ruck (bilder 1) |  |
| B0009 | 12 | D Animation | `bild.tempo` | sz01 · krampus · 3.63–3.67 s | tempo (bilder 1) |  |
| B0010 | 12 | D Animation | `bild.ruck` | sz01 · krampus · 3.7–3.77 s | ruck (bilder 2) |  |
| B0011 | 12 | D Animation | `bild.tempo` | sz01 · krampus · 3.73–3.8 s | tempo (bilder 2) |  |
| B0012 | 12 | D Animation | `bild.ruck` | sz01 · krampus · 3.8–3.87 s | ruck (bilder 2) |  |
| B0013 | 12 | D Animation | `bild.tempo` | sz01 · krampus · 3.87–3.93 s | tempo (bilder 2) |  |
| B0014 | 12 | D Animation | `bild.ruck` | sz01 · krampus · 3.93–4.0 s | ruck (bilder 2) |  |
| B0015 | 12 | D Animation | `bild.tempo` | sz01 · krampus · 4.0–4.07 s | tempo (bilder 2) |  |
| B0016 | 12 | D Animation | `bild.ruck` | sz01 · krampus · 4.1–4.13 s | ruck (bilder 1) |  |
| B0017 | 12 | D Animation | `bild.ruck` | sz01 · kind · 8.0–8.07 s | ruck (bilder 2) |  |
| B0018 | 12 | D Animation | `bild.tempo` | sz01 · kind · 8.0–8.03 s | tempo (bilder 1) |  |
| B0019 | 12 | F Kamera und Film | `bild.schrift_kopf` | sz01 · kind · 8.97–9.03 s | schrift_kopf (bilder 2) |  |
| B0020 | 12 | D Animation | `bild.ruck` | sz01 · nachtkrapp · 9.67–10.37 s | ruck (bilder 21) |  |
| B0021 | 12 | D Animation | `bild.tempo` | sz01 · nachtkrapp · 9.67–10.33 s | tempo (bilder 20) |  |
| B0022 | 12 | D Animation | `bewegung.richtung` | sz01 · s01 · kind · 0.0–2.77 s | kind: gehen (Bewegung m01, 2.8 s): entschieden war 'rechts', gebaut wurde 'links' – die Richtung war eine Annahme; die Regie hat sie geaendert, ohne es zu protokollieren | studio/regie.baue_szene(): 'kein Platz Richtung Monster: andersherum gehen' |
| B0023 | 12 | E Raum | `raum.beruehrung` | sz01 · kind/krampus · 7.23–9.03 s | kind und krampus: Abstand der Mitten mindestens 0.9 m (Koerperkern 0.473 m), Kaesten ueberdeckt bis 97% |  |
| B0024 | 12 | E Raum | `raum.beruehrung` | sz01 · krampus/nachtkrapp · 9.03–14.17 s | krampus und nachtkrapp: Abstand der Mitten mindestens 0.935 m (Koerperkern 0.464 m), Kaesten ueberdeckt bis 61% |  |
| B0025 | 12 | C Figuren und Monster | `szene.warnung` | sz01 | Bildaufbau (Gesichter frei von Schrift): RG_Erzaehler: Fuesse bei 92 % der Bildhoehe (rund 120 Bilder, z. B. Bild 230) – in der Totale sollen sie ueber dem Untertitelband stehen (hoechstens 78 %) |  |
| B0026 | 12 | C Figuren und Monster | `szene.warnung` | sz01 | Bildaufbau (Gesichter frei von Schrift): RG_Krampus: Fuesse bei 95 % der Bildhoehe (rund 134 Bilder, z. B. Bild 110) – in der Totale sollen sie ueber dem Untertitelband stehen (hoechstens 78 %) |  |
| B0027 | 12 | C Figuren und Monster | `szene.warnung` | sz01 | Flimmergefahr: 'CH_Krampus.Arm_L' und 'CH_Nachtkrapp.Brustfedern_A' liegen in gleicher Tiefe uebereinander (Abstand 0.0 mm) – Flimmergefahr |  |
| B0028 | 12 | C Figuren und Monster | `szene.warnung` | sz01 | Flimmergefahr: 'CH_Krampus.Bein_L' und 'CH_Nachtkrapp.Randlicht' liegen in gleicher Tiefe uebereinander (Abstand 0.0 mm) – Flimmergefahr |  |

## Entscheidungen

34 gueltige Entscheidungen: 15 text, 5 annahme, 4 stil, 8 regel, 2 korrektur.

**Annahmen** – das stand nicht im Text, das Studio hat einen Standard gewaehlt:

| Feld | Wert | Modul | Grund |
|---|---|---|---|
| `figuren.kind.outfit` | rotkapuze | geschichte | Tabelle Outfit je Ort (erster Ort der Geschichte) |
| `figuren.krampus.variante` | augenringe_deutlich | geschichte | in studio/geschichte.py fest eingetragen |
| `szenen[sz01].umgebung.lebendig` | voll | produktion | Stufe der Umgebungsbewegung: Drehbuch (geschichte.py traegt immer 'voll' ein) |
| `szenen[sz01].bewegungen[m01].richtung` | rechts | geschichte | studio/geschichte.py liest keine Richtung aus dem Text: Gehen immer nach rechts, Rennen nach links, sobald ein Monster da ist, Monster bewegen sich immer nach links |
| `szenen[sz01].bewegungen[m03].richtung` | links | geschichte | studio/geschichte.py liest keine Richtung aus dem Text: Gehen immer nach rechts, Rennen nach links, sobald ein Monster da ist, Monster bewegen sich immer nach links |

## Textabdeckung

15 von 16 Inhaltswoertern haben eine Entscheidung ausgeloest (94%). Anteil der Inhaltswoerter, die irgendeine Entscheidung ausgeloest haben – eine Untergrenze fuer Auslassungen, kein Mass fuer Verstaendnis.

| Satz | Text | ohne Wirkung |
|---|---|---|
| s01 | Tom ging durch die enge Gasse. | enge |
| s02 | Vor ihm stampfte der Krampus heran und rasselte mit der Kette. | – |
| s03 | Tom wich zurück. | – |
| s04 | Da flatterte hinter ihm der Nachtkrapp auf die Mauer und starrte ihn an. | – |

## Soll und Ist der Fortbewegungen

| Szene | Bewegung | Figur | Art | Richtung Soll | Richtung Ist | Weg gebaut | natuerlicher Weg | frei bis Buehnenrand |
|---|---|---|---|---|---|---|---|---|
| sz01 | m01 | kind | gehen | rechts | links | 0.81 m | 0.8145 m | 3.00 m |
| sz01 | m03 | krampus | bewegen | links | links | 0.94 m | 1.0 m | 2.62 m |

## Nicht geprueft

- Kein Bild wurde gerendert: alle Aussagen ueber das Bild stammen aus der Vermessung der gebauten Szene, nicht aus Bildpunkten.
- Der Ton wurde nicht gemischt; die Stimme hat niemand angehoert.
- Ob der Film die Geschichte verstaendlich erzaehlt und gut aussieht, kann nur ein Mensch am fertigen Video beurteilen (Sichtpruefung: ausstehend, Hoerpruefung: ausstehend).
