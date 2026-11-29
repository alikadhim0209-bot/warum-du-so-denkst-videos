# Produktionsbericht – test_d_beispielsatz

Lauf vom 2026-11-29 20:23:53 auf dem Stand `d5cd5ff` · studio/kern (Auftrag 13, Arbeitspaket 1 – Entwicklungsbereich)

**Gesamturteil: nicht bestanden** – 15 Fehler, 15 Hinweise.

Das Urteil ist aus den Zustaenden der Schritte berechnet. Gerendert wurde nichts; Bild und Ton hat kein Mensch geprueft.

## Schritte

| Nr | Schritt | System | Stand des Moduls | Zustand in diesem Lauf | Fehler | Hinweise | s |
|---|---|---|---|---|---|---|---|
| 1 | Geschichte eingeben | A | vorhanden | **bestanden** | 0 | 0 | 0.0 |
| 2 | Geschichte analysieren | A | teilweise | **nicht bestanden** | 4 | 3 | 0.0 |
| 3 | Inhalt und Szenen strukturieren | A | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 4 | Drehbuch erstellen | B | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 5 | Figuren auswaehlen | C | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 6 | Figurenpositionen planen | E | fehlt | **nicht vorhanden** | 0 | 0 | 0.0 |
| 7 | Bewegungen planen | D | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 8 | Kamera planen | F | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 9 | Umgebung und Licht planen | G | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 10 | Audio planen | H | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 11 | Alle Szenen auf Fehler pruefen | Q | vorhanden | **bestanden mit Hinweisen** | 0 | 1 | 0.0 |
| 12 | Animation erstellen | D | teilweise | **nicht bestanden** | 11 | 11 | 65.5 |
| 13 | Audio erstellen und synchronisieren | H | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 14 | Video rendern | I | vorhanden | **gesperrt** – Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers | 0 | 0 | 0.0 |
| 15 | Video analysieren | I | vorhanden | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 16 | Fehler korrigieren | Q | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 17 | Erneut pruefen | Q | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 18 | Endabnahme | Q | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 19 | Export | I | vorhanden | **gesperrt** – Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers | 0 | 0 | 0.0 |
| 20 | Produktionsbericht | Q | vorhanden | **bestanden** | 0 | 0 | 0.0 |

## Befunde

### Fehler (15)

| Kennung | Schritt | System | Regel | Wo | Befund | Ursache |
|---|---|---|---|---|---|---|
| B0002 | 2 | A Geschichte und Drehbuch | `geschichte.richtung` | sz01 · s01 | Richtungsangabe 'hervor' hat keine Entscheidung ausgeloest („Der Krampus trat hinter dem Haus hervor.“) |  |
| B0004 | 2 | A Geschichte und Drehbuch | `geschichte.richtung` | sz01 · s02 | Richtungsangabe 'links' hat keine Entscheidung ausgeloest („Das Kind bemerkte ihn und rannte panisch nach links davon.“) – die Richtung von kind:rennen ist eine Annahme |  |
| B0005 | 2 | A Geschichte und Drehbuch | `geschichte.richtung` | sz01 · s02 | Richtungsangabe 'davon' hat keine Entscheidung ausgeloest („Das Kind bemerkte ihn und rannte panisch nach links davon.“) – die Richtung von kind:rennen ist eine Annahme |  |
| B0006 | 2 | A Geschichte und Drehbuch | `geschichte.hauptwort_ungenutzt` | sz01 · s02 | Hauptwort ohne Wirkung: Kind – ein Wesen, Gegenstand oder Ereignis der Geschichte kommt im Film nicht vor („Das Kind bemerkte ihn und rannte panisch nach links davon.“) |  |
| B0009 | 12 | D Animation | `bild.rutschen` | sz01 · kind · 0.0–3.83 s | rutschen (fuss L, bilder 115, davon_im_bild 112, weg_cm 10.0) |  |
| B0010 | 12 | D Animation | `bild.rutschen` | sz01 · kind · 0.0–3.83 s | rutschen (fuss R, bilder 115, davon_im_bild 112, weg_cm 2.9) |  |
| B0014 | 12 | D Animation | `bild.rutschen` | sz01 · kind · 4.73–4.97 s | rutschen (fuss L, bilder 7, davon_im_bild 7, weg_cm 5.9) |  |
| B0015 | 12 | D Animation | `bild.rutschen` | sz01 · kind · 4.73–4.97 s | rutschen (fuss R, bilder 7, davon_im_bild 1, weg_cm 20.1) |  |
| B0019 | 12 | D Animation | `bild.rutschen` | sz01 · kind · 5.87–6.1 s | rutschen (fuss L, bilder 7, davon_im_bild 7, weg_cm 20.0) |  |
| B0020 | 12 | D Animation | `bild.rutschen` | sz01 · kind · 5.87–6.1 s | rutschen (fuss R, bilder 7, davon_im_bild 7, weg_cm 5.9) |  |
| B0022 | 12 | D Animation | `bild.rutschen` | sz01 · kind · 6.97–7.23 s | rutschen (fuss L, bilder 8, davon_im_bild 8, weg_cm 6.8) |  |
| B0023 | 12 | D Animation | `bild.rutschen` | sz01 · kind · 6.97–7.23 s | rutschen (fuss R, bilder 8, davon_im_bild 8, weg_cm 23.3) |  |
| B0025 | 12 | D Animation | `bild.rutschen` | sz01 · kind · 8.1–8.37 s | rutschen (fuss L, bilder 8, davon_im_bild 8, weg_cm 23.3) |  |
| B0026 | 12 | D Animation | `bild.rutschen` | sz01 · kind · 8.1–8.37 s | rutschen (fuss R, bilder 8, davon_im_bild 8, weg_cm 6.8) |  |
| B0027 | 12 | D Animation | `bewegung.weg` | sz01 · s02 · kind · 3.7–8.53 s | kind: rennen (Bewegung m02, 4.8 s): gebauter Weg 1.70 m = 30% des natuerlichen Wegs (5.60 m) – die Beine laufen viel schneller, als die Figur vorankommt (Laufen auf der Stelle) | Start bei x = -0.60 m, bis zum Buehnenrand in Planrichtung 1.70 m; die Regie kuerzt den Weg am Rand und an anderen Figuren |

### Hinweise (15)

| Kennung | Schritt | System | Regel | Wo | Befund | Ursache |
|---|---|---|---|---|---|---|
| B0001 | 2 | A Geschichte und Drehbuch | `geschichte.ortsangabe` | sz01 · s01 | Ortsangabe „hinter dem Haus“ hat keine Entscheidung ausgeloest („Der Krampus trat hinter dem Haus hervor.“) |  |
| B0003 | 2 | A Geschichte und Drehbuch | `geschichte.inhalt_ungenutzt` | sz01 · s01 | ohne Wirkung: trat („Der Krampus trat hinter dem Haus hervor.“) |  |
| B0007 | 2 | A Geschichte und Drehbuch | `geschichte.inhalt_ungenutzt` | sz01 · s02 | ohne Wirkung: bemerkte, panisch („Das Kind bemerkte ihn und rannte panisch nach links davon.“) |  |
| B0008 | 11 | D Animation | `animation.auftritt_fehlt` | sz01 · s01 · krampus | krampus erscheint ohne Auftrittsbewegung – die Figur wird im Bild 7 eingeblendet | es gibt keine Auftritts-Animation; 'erscheinen' schaltet nur die Sichtbarkeit |
| B0011 | 12 | D Animation | `bild.ruck` | sz01 · kind · 3.7–3.73 s | ruck (bilder 1) |  |
| B0012 | 12 | F Kamera und Film | `bild.schrift_kopf` | sz01 · kind · 3.7–3.73 s | schrift_kopf (bilder 1) |  |
| B0013 | 12 | F Kamera und Film | `bild.anschnitt_auftritt` | sz01 · kind · 4.2–5.33 s | anschnitt_auftritt (bilder 34, kleinster_sichtbarer_anteil 0.0679) |  |
| B0016 | 12 | D Animation | `bild.schweben` | sz01 · kind · 5.27–5.57 s | schweben (bilder 9, hoehe_cm 3.9) |  |
| B0017 | 12 | F Kamera und Film | `bild.kopfumriss_auftritt` | sz01 · kind · 5.33–5.4 s | kopfumriss_auftritt (bilder 2, teil Kopf_Kontur, ueberstand_px 9.0) |  |
| B0018 | 12 | F Kamera und Film | `bild.randluft` | sz01 · kind · 5.33–5.43 s | randluft (bilder 3) |  |
| B0021 | 12 | D Animation | `bild.schweben` | sz01 · kind · 6.4–6.7 s | schweben (bilder 9, hoehe_cm 3.9) |  |
| B0024 | 12 | D Animation | `bild.schweben` | sz01 · kind · 7.53–7.83 s | schweben (bilder 9, hoehe_cm 3.9) |  |
| B0028 | 12 | E Raum | `raum.beruehrung` | sz01 · kind/krampus · 0.2–4.07 s | kind und krampus: Abstand der Mitten mindestens 1.2 m (Koerperkern 0.473 m), Kaesten ueberdeckt bis 46% |  |
| B0029 | 12 | C Figuren und Monster | `szene.warnung` | sz01 | Bildaufbau (Gesichter frei von Schrift): RG_Erzaehler: Fuesse bei 92 % der Bildhoehe (rund 235 Bilder, z. B. Bild 112) – in der Totale sollen sie ueber dem Untertitelband stehen (hoechstens 78 %) |  |
| B0030 | 12 | C Figuren und Monster | `szene.warnung` | sz01 | Bildaufbau (Gesichter frei von Schrift): RG_Krampus: Fuesse bei 91 % der Bildhoehe (rund 112 Bilder, z. B. Bild 112) – in der Totale sollen sie ueber dem Untertitelband stehen (hoechstens 78 %) |  |

## Entscheidungen

16 gueltige Entscheidungen: 3 text, 6 annahme, 2 stil, 4 regel, 1 korrektur.

**Annahmen** – das stand nicht im Text, das Studio hat einen Standard gewaehlt:

| Feld | Wert | Modul | Grund |
|---|---|---|---|
| `figuren.kind.vorlage` | Erzaehler | geschichte | kein Name gefunden – Standardfigur |
| `figuren.kind.outfit` | klassik | geschichte | Tabelle Outfit je Ort (erster Ort der Geschichte) |
| `figuren.krampus.variante` | augenringe_deutlich | geschichte | in studio/geschichte.py fest eingetragen |
| `szenen[sz01].ort` | dorfstrasse_nacht | geschichte | Ort dorfstrasse_nacht: kein Ortswort – wie davor (dorfstrasse_nacht) |
| `szenen[sz01].umgebung.lebendig` | voll | produktion | Stufe der Umgebungsbewegung: Drehbuch (geschichte.py traegt immer 'voll' ein) |
| `szenen[sz01].bewegungen[m02].richtung` | links | geschichte | studio/geschichte.py liest keine Richtung aus dem Text: Gehen immer nach rechts, Rennen nach links, sobald ein Monster da ist, Monster bewegen sich immer nach links |

## Textabdeckung

5 von 10 Inhaltswoertern haben eine Entscheidung ausgeloest (50%). Anteil der Inhaltswoerter, die irgendeine Entscheidung ausgeloest haben – eine Untergrenze fuer Auslassungen, kein Mass fuer Verstaendnis.

| Satz | Text | ohne Wirkung |
|---|---|---|
| s01 | Der Krampus trat hinter dem Haus hervor. | trat, Haus |
| s02 | Das Kind bemerkte ihn und rannte panisch nach links davon. | Kind, bemerkte, panisch |

## Soll und Ist der Fortbewegungen

| Szene | Bewegung | Figur | Art | Richtung Soll | Richtung Ist | Weg gebaut | natuerlicher Weg | frei bis Buehnenrand |
|---|---|---|---|---|---|---|---|---|
| sz01 | m02 | kind | rennen | links | links | 1.70 m | 5.602 m | 1.70 m |

## Nicht geprueft

- Kein Bild wurde gerendert: alle Aussagen ueber das Bild stammen aus der Vermessung der gebauten Szene, nicht aus Bildpunkten.
- Der Ton wurde nicht gemischt; die Stimme hat niemand angehoert.
- Ob der Film die Geschichte verstaendlich erzaehlt und gut aussieht, kann nur ein Mensch am fertigen Video beurteilen (Sichtpruefung: ausstehend, Hoerpruefung: ausstehend).
