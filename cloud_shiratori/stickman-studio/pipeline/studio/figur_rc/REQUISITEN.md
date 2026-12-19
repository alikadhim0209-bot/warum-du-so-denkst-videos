# Requisiten-Bibliothek `requisiten.py` (02.12.2026)

Gegenstaende im Original-Look fuer figur_rc. Teile: `requisiten.py` (Rahmen, Revolver, Bierkrug, Becher, Handy), `requisiten_waffen.py` (Gewehr, Schwert, Messer,
Speer, Hammer, Peitsche, Schild, Krone, Hut, Halfter), `requisiten_alltag.py` (Lupe, Stift, Klemmbrett, Stoppuhr, Armband, Koffer, Karton, Scheck, Rubbellos, Ballon).
Test: `productions/_figur_rc_test/bau_requisiten.py` (Blender, ein Prozess), Bogen: `productions/_figur_rc_test/requisiten_bogen.png`.

## Benutzung
```python
from studio.figur_rc import requisiten as req
gun = req.bauen("revolver", fig=eddie, farbe=None, groesse=1.0)    # farbe=None = Originalfarbe; req.liste() zeigt alle Namen
d = eddie.halte(gun, hand="rechts")        # oder req.halte(eddie, gun, "rechts"); alter Aufruf eddie.halte("L", gun) bleibt gueltig
req.ausrichten(eddie, gun, "rechts", ort=Vector(...), spitze=(-1,0,0), oben=(0,0,1), frame=f)   # IK-Hand so, dass Spitze/Oben in Weltrichtung zeigen
print(req.pruefe(eddie, gun, "rechts", 1, 60))   # Messung ueber Bilder; req.schulter(fig, hand) = Schulterpunkt
effekte.muendungsfeuer(gun["wurzel"].matrix_world @ req.muendung(gun), ...)   # Revolver/Gewehr
```
Zweihand-Gewehr: `halte(gew, hand="rechts")` (Pistolengriff) und `halte(gew, hand="links", griff="vorn")`; Halfter/Hut/Krone brauchen `fig`. Armband: `halte` legt es ans Handgelenk.
`hand` = "links"/"rechts"/"L"/"R". Rechts wird nie gespiegelt (Drehung statt Spiegelung; Griff-Oberende zeigt zur Daumenseite).

## Haltepunkte (griff)
`radius, mitte, achse (A), lauf (B), form, kontakt, sym_a`. Hand-Raum: A -> quer (Daumenseite), B -> Fingerrichtung (= Unterarm), A x B -> Handflaechen-Normale.
Formen: `faust` (alle Finger um den Stab), `pistolengriff` (Zeigefinger lang am Abzug, nicht gemessen), `zange` (Daumen+Zeigefinger, Rest eingerollt; Scheck, Rubbellos, Stift),
`flachhand` (Gegenstand liegt auf der offenen Hand: Handy, Stoppuhr, Karton). Duenne Griffe (< 6 mm) werden mit 6 mm gegriffen. Finger-Feinsuche (`_verfeinern`) legt alle 3 Glieder auf den Griffkreis.

| Name | Mass (m) | Form | Griff-Achse/Lauf | Spitze |
|---|---|---|---|---|
| revolver | Lauf 0.69, gesamt 0.70, Trommel r 0.09, Griff r 0.034 | pistolengriff | Z / +Y | +Y |
| gewehr | 1.30, Griff r 0.030, Vorderschaft r 0.034 (griff="vorn") | pistolengriff + faust | Z / +Y | +Y |
| schwert | 1.05 (Klinge 0.82), Griff r 0.021 | faust | Z / Y | +Z |
| messer | 0.38, Griff r 0.019 | faust | Z / Y | +Z |
| speer | 2.35, Schaft r 0.015, Griff Schaftmitte | faust | Z / Y | +Z |
| schild | r 0.32, Front -Y, Griffstab hinten | faust | X / Z | -Y |
| hammer | 0.62, Kopf 0.30 x 0.10 | faust | Z / Y | +Z |
| peitsche | Griff 0.28 + Schnur ca. 1.1 | faust | Z / Y | +Z |
| bierkrug / becher | 0.20 / 0.13 hoch, Henkel r 0.015 / 0.012 | faust | Z / -X | +Z |
| handy | 0.098 x 0.195 x 0.014 | flachhand | Auflage / Y | +Y |
| lupe | Ring r 0.17, Stiel 0.26 | faust | Z / Y | +Z |
| stift | 0.32, r 0.011 | zange | Z / Y | -Z |
| klemmbrett | 0.30 x 0.42 | faust (Haltestab) | X / Z | +Z |
| stoppuhr | r 0.075 | flachhand | - | +Y |
| armband | Ring r 0.024, Display 0.05 | tragen am Handgelenk | - | - |
| koffer | 0.42 x 0.13 x 0.30, Buegel r 0.012 | faust | X / -Z | +Z |
| karton | 0.34 x 0.26 x 0.24 | flachhand | - | +Y |
| scheck | 0.36 x 0.16 | zange | X / -Z | +Z |
| rubbellos | 0.16 x 0.22 | zange | X / -Z | +Z |
| ballon | r 0.20 (hoch 0.45), Schnur 0.9 | faust (Schnur) | Z / Y | +Z |
| krone / hut / halfter | Krone r 0.16, Hoehe 0.09+Zacken | getragen (Kopf/Hueft) | - | - |

## Messung an den Originalen
Quellen: ausgeschnittene Sprites `productions/_sprites/eddie/elemente/props_*.png` (gemessen per k-means, Pixel) und Standbilder der Videos (Kontaktbogen `_figur_rc_test/ref_req/sheet_*.png`, Groessen geschaetzt).
- **Revolver (gemessen, props_revolver_zielen 403x241 px):** Seitenverhaeltnis 1.67 inkl. Hand; Lauf ca. 70 % der Laenge, Laufdicke ca. 12 % der Laenge, Trommel ca. 30 % der Hoehe (also gross, "riesig"); Farben Tusche #292038 (61 % der Flaeche), Metall #2C345C, Mittelton #62688E, Hell #B3B7D2, Glanz #EAEDF8 (4 %); Linien dunkel, Glanzstreifen oben am Lauf und an der Trommel. Zweite Fassung (boden): Griff Perlmutt #937573/#795F5A mit Gold #A4873F. -> Revolver: Metall #4A5A8E/#2C345C, Griff Perlmutt #F6F1E8, Messing #D8A93A, Glanz #EAEDF8.
- **Handy (gemessen, 427x121 px, Perspektive):** Gehaeuse #2E1D38 / #4C385F, Schirm Violett-Rosa-Verlauf (#685A8F, #A784B0, #EDC0D3), Mitteilungskarte #F6EEFB, Verhaeltnis ca. 1:2; Detailstaerke: Kachel/Uhr/Karte flach, keine Textur.
- **Bierkrug (gemessen, props_gast_bier 116x167):** Glas dick, Henkel gross, Bier gelb-orange, Schaum #F5E7D8/weiss; wirkt im Bild ca. 0.8 x Kopfhoehe -> 0.20 m.
- **Schild (speer02, geschaetzt):** Durchmesser ca. 1.0-1.1 x Kopfdurchmesser, Stahlscheibe hellgrau-blau (#A0ABBA) mit blauem Ring, Goldrand (#E8B340), Buckel, Nieten.
- **Krone (geschaetzt):** Gold (#F2C14E) mit dunklem Umriss, 5 Zacken mit Perlen, Juwelen; Breite ca. 0.9 x Kopfbreite.
- **Speer (geschaetzt):** Schaft Holz (#B07A44), Blattspitze Stahl, ca. 2.3 m (rund 4.5 Kopfhoehen), rotes Band.
- **Lupe (zahlen02, geschaetzt):** Goldring (Ring-r ca. 0.65 x Kopfradius), Griff braun (#6C3E24), Glas hell mit weissem Glanzstreifen.
- **Allgemein:** Umriss dick dunkel (Tusche #1A1626, 0.006-0.010 m), flache Farbflaechen mit einem Schattenton, weisse Glanzstreifen ohne Umriss (`B.glanz`), kleine Details (Nieten, Perlen, Rillen) einzeln gebaut. Waffen sind gross (Revolver-Lauf ca. 1.3 x Kopfdurchmesser).
- Nicht gemessen/kein Original-Bild gefunden: Gewehr, Hammer, Peitsche, Klemmbrett, Stoppuhr, Armband, Koffer, Karton, Scheck, Rubbellos, Ballon (frei nach Stil: Farben/Linien/Glanz wie oben).

## Messwerte Test (Eddie, 60 Bilder, Arm schwingt)
Hand-zu-Griff max. 1.6 mm (alle Faust/Zange-Gegenstaende), Ballon 4.8 mm, Flachhand-Gegenstaende (Handy, Stoppuhr, Karton) < 0.001 mm, Armband 0. Alle < 0.01 m.
Keine Pruefung der Pistolenform "Zeigefinger am Abzug" (Zeigefinger ausgenommen). Grenzen: kein Text auf Handy/Scheck/Rubbellos (nur Balken), Gewehr zweite Hand per Nachfuehren (Ziel = Vorderschaft), Spitze/Oben-Ausrichtung per `ausrichten`.
