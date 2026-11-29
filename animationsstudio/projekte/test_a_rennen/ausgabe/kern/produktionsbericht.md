# Produktionsbericht – test_a_rennen

Lauf vom 2026-11-29 20:18:47 auf dem Stand `d5cd5ff` · studio/kern (Auftrag 13, Arbeitspaket 1 – Entwicklungsbereich)

**Gesamturteil: nicht bestanden** – 5 Fehler, 15 Hinweise.

Das Urteil ist aus den Zustaenden der Schritte berechnet. Gerendert wurde nichts; Bild und Ton hat kein Mensch geprueft.

## Schritte

| Nr | Schritt | System | Stand des Moduls | Zustand in diesem Lauf | Fehler | Hinweise | s |
|---|---|---|---|---|---|---|---|
| 1 | Geschichte eingeben | A | vorhanden | **bestanden** | 0 | 0 | 0.0 |
| 2 | Geschichte analysieren | A | teilweise | **nicht bestanden** | 1 | 6 | 0.0 |
| 3 | Inhalt und Szenen strukturieren | A | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 4 | Drehbuch erstellen | B | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 5 | Figuren auswaehlen | C | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 6 | Figurenpositionen planen | E | fehlt | **nicht vorhanden** | 0 | 0 | 0.0 |
| 7 | Bewegungen planen | D | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 8 | Kamera planen | F | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 9 | Umgebung und Licht planen | G | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 10 | Audio planen | H | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 11 | Alle Szenen auf Fehler pruefen | Q | vorhanden | **bestanden mit Hinweisen** | 0 | 1 | 0.0 |
| 12 | Animation erstellen | D | teilweise | **nicht bestanden** | 4 | 8 | 71.5 |
| 13 | Audio erstellen und synchronisieren | H | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 14 | Video rendern | I | vorhanden | **gesperrt** – Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers | 0 | 0 | 0.0 |
| 15 | Video analysieren | I | vorhanden | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 16 | Fehler korrigieren | Q | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 17 | Erneut pruefen | Q | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 18 | Endabnahme | Q | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 19 | Export | I | vorhanden | **gesperrt** – Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers | 0 | 0 | 0.0 |
| 20 | Produktionsbericht | Q | vorhanden | **bestanden** | 0 | 0 | 0.0 |

## Befunde

### Fehler (5)

| Kennung | Schritt | System | Regel | Wo | Befund | Ursache |
|---|---|---|---|---|---|---|
| B0005 | 2 | A Geschichte und Drehbuch | `geschichte.richtung` | sz01 · s03 | Richtungsangabe 'davon' hat keine Entscheidung ausgeloest („Jonas erschrak und rannte davon.“) – die Richtung von kind:rennen ist eine Annahme |  |
| B0009 | 12 | D Animation | `bild.rutschen` | sz01 · kind · 3.5–8.13 s | rutschen (fuss R, bilder 139, davon_im_bild 34, weg_cm 3.1) |  |
| B0010 | 12 | D Animation | `bild.rutschen` | sz01 · kind · 4.1–8.13 s | rutschen (fuss L, bilder 121, davon_im_bild 16, weg_cm 11.5) |  |
| B0011 | 12 | F Kamera und Film | `bild.kopfumriss_stehend` | sz01 · krampus · 4.7–7.27 s | kopfumriss_stehend (bilder 77, teil Horn_L, ueberstand_px 720.7) |  |
| B0019 | 12 | D Animation | `bewegung.weg` | sz01 · s03 · kind · 7.83–10.27 s | kind: rennen (Bewegung m04, 2.4 s): gebauter Weg 0.34 m = 12% des natuerlichen Wegs (2.80 m) – die Beine laufen viel schneller, als die Figur vorankommt (Laufen auf der Stelle) | Start bei x = -1.96 m, bis zum Buehnenrand in Planrichtung 0.34 m; die Regie kuerzt den Weg am Rand und an anderen Figuren |

### Hinweise (15)

| Kennung | Schritt | System | Regel | Wo | Befund | Ursache |
|---|---|---|---|---|---|---|
| B0001 | 2 | A Geschichte und Drehbuch | `geschichte.inhalt_ungenutzt` | sz01 · s01 | ohne Wirkung: abends, allein („Jonas ging abends allein die Dorfstraße entlang.“) |  |
| B0002 | 2 | A Geschichte und Drehbuch | `geschichte.ortsangabe` | sz01 · s02 | Ortsangabe „aus dem Schatten“ hat keine Entscheidung ausgeloest („Plötzlich trat der Krampus aus dem Schatten.“) |  |
| B0003 | 2 | A Geschichte und Drehbuch | `geschichte.zeitangabe` | sz01 · s02 | Zeit- oder Ursachenwort 'Plötzlich' nicht ausgewertet – gezeigt wird die Reihenfolge des Textes |  |
| B0004 | 2 | A Geschichte und Drehbuch | `geschichte.inhalt_ungenutzt` | sz01 · s02 | ohne Wirkung: trat („Plötzlich trat der Krampus aus dem Schatten.“) |  |
| B0006 | 2 | A Geschichte und Drehbuch | `geschichte.zeitangabe` | sz01 · s04 | Zeit- oder Ursachenwort 'Erst' nicht ausgewertet – gezeigt wird die Reihenfolge des Textes |  |
| B0007 | 2 | A Geschichte und Drehbuch | `geschichte.inhalt_ungenutzt` | sz01 · s04 | ohne Wirkung: blieb, stehen („Erst an der Laterne blieb er stehen und keuchte.“) |  |
| B0008 | 11 | D Animation | `animation.auftritt_fehlt` | sz01 · s02 · krampus | krampus erscheint ohne Auftrittsbewegung – die Figur wird im Bild 133 eingeblendet | es gibt keine Auftritts-Animation; 'erscheinen' schaltet nur die Sichtbarkeit |
| B0012 | 12 | D Animation | `bild.ruck` | sz01 · kind · 7.83–7.9 s | ruck (bilder 2) |  |
| B0013 | 12 | D Animation | `bild.tempo` | sz01 · kind · 7.83–7.87 s | tempo (bilder 1) |  |
| B0014 | 12 | D Animation | `bild.schweben` | sz01 · kind · 8.87–9.63 s | schweben (bilder 23, hoehe_cm 3.9) |  |
| B0015 | 12 | H Ton | `bild.kontakt_ton_fehlt_rand` | sz01 · kind · 10.27–10.27 s | Fussaufsatz ohne Ton am Anfang oder Ende einer vertonten Schrittfolge (fuss L, ton -) |  |
| B0016 | 12 | D Animation | `bild.ruck` | sz01 · kind · 10.27–10.3 s | ruck (bilder 1) |  |
| B0017 | 12 | D Animation | `bild.tempo` | sz01 · kind · 10.27–10.3 s | tempo (bilder 1) |  |
| B0018 | 12 | D Animation | `bewegung.richtung` | sz01 · s01 · kind · 0.0–4.2 s | kind: gehen (Bewegung m01, 4.2 s): entschieden war 'rechts', gebaut wurde 'links' – die Richtung war eine Annahme; die Regie hat sie geaendert, ohne es zu protokollieren | studio/regie.baue_szene(): 'kein Platz Richtung Monster: andersherum gehen' |
| B0020 | 12 | C Figuren und Monster | `szene.warnung` | sz01 | Bildaufbau (Gesichter frei von Schrift): RG_Erzaehler: Fuesse bei 90 % der Bildhoehe (rund 202 Bilder, z. B. Bild 233) – in der Totale sollen sie ueber dem Untertitelband stehen (hoechstens 78 %) |  |

## Entscheidungen

29 gueltige Entscheidungen: 11 text, 5 annahme, 4 stil, 8 regel, 1 korrektur.

**Annahmen** – das stand nicht im Text, das Studio hat einen Standard gewaehlt:

| Feld | Wert | Modul | Grund |
|---|---|---|---|
| `figuren.kind.outfit` | klassik | geschichte | Tabelle Outfit je Ort (erster Ort der Geschichte) |
| `figuren.krampus.variante` | augenringe_deutlich | geschichte | in studio/geschichte.py fest eingetragen |
| `szenen[sz01].umgebung.lebendig` | voll | produktion | Stufe der Umgebungsbewegung: Drehbuch (geschichte.py traegt immer 'voll' ein) |
| `szenen[sz01].bewegungen[m01].richtung` | rechts | geschichte | studio/geschichte.py liest keine Richtung aus dem Text: Gehen immer nach rechts, Rennen nach links, sobald ein Monster da ist, Monster bewegen sich immer nach links |
| `szenen[sz01].bewegungen[m04].richtung` | links | geschichte | studio/geschichte.py liest keine Richtung aus dem Text: Gehen immer nach rechts, Rennen nach links, sobald ein Monster da ist, Monster bewegen sich immer nach links |

## Textabdeckung

10 von 16 Inhaltswoertern haben eine Entscheidung ausgeloest (62%). Anteil der Inhaltswoerter, die irgendeine Entscheidung ausgeloest haben – eine Untergrenze fuer Auslassungen, kein Mass fuer Verstaendnis.

| Satz | Text | ohne Wirkung |
|---|---|---|
| s01 | Jonas ging abends allein die Dorfstraße entlang. | abends, allein |
| s02 | Plötzlich trat der Krampus aus dem Schatten. | trat, Schatten |
| s03 | Jonas erschrak und rannte davon. | – |
| s04 | Erst an der Laterne blieb er stehen und keuchte. | blieb, stehen |

## Soll und Ist der Fortbewegungen

| Szene | Bewegung | Figur | Art | Richtung Soll | Richtung Ist | Weg gebaut | natuerlicher Weg | frei bis Buehnenrand |
|---|---|---|---|---|---|---|---|---|
| sz01 | m01 | kind | gehen | rechts | links | 1.36 m | 1.3574 m | 2.90 m |
| sz01 | m04 | kind | rennen | links | links | 0.34 m | 2.801 m | 0.34 m |

## Nicht geprueft

- Kein Bild wurde gerendert: alle Aussagen ueber das Bild stammen aus der Vermessung der gebauten Szene, nicht aus Bildpunkten.
- Der Ton wurde nicht gemischt; die Stimme hat niemand angehoert.
- Ob der Film die Geschichte verstaendlich erzaehlt und gut aussieht, kann nur ein Mensch am fertigen Video beurteilen (Sichtpruefung: ausstehend, Hoerpruefung: ausstehend).
