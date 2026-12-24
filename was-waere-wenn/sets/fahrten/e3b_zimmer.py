"""Kamerafahrten im Zimmer von DU (Folge 3, Kulisse e3b_zimmer). Ansicht a = Tag (Fahrten a*), b = Abend (Fahrten b*), gleiche Geometrie.

MASSE (Meter; x rechts, y nach hinten, z hoch)
  Raum      x -3.8..3.8, y -3.4 (vierte Wand, nur bei b3/b7) .. 2.4, Hoehe 2.8. Rechte Wand: Zimmertuer bei y -.95 (geschlossen).
  Bett      Mitte x -2.55, Breite 1.76, y .2 (Fussende) .. 2.32 (Kopfteil an der Rueckwand). Matratze oben .57, Bettdecke (Objekt 'Bettdecke') oben .60,
            zwei Huegel bis ca. .72, Deckenkante y 1.74. Kissen z .60-.80. Rechte Bettkante x -1.67.
  Schrank   aussen x .45..3.05, y 1.38 (Front) .. 2.36, Hoehe 2.3; innen 2.5 breit, .95 tief, 2.13 hoch, Boden .12.
            Zwischen den Regaltuermen (Pfosten x .88 / 2.62) 1.70 frei; dort Matratze, Oberkante .26. Kleiderstange z 1.76, y 1.9 (Mitte x 1.4-2.1 frei).
            Fachboeden z .56 / 1.00 / 1.44 (Tuerme, je .34 breit, .41 hoch), Hutfach z 1.87 ueber die ganze Breite (.38 hoch, vorn .3 m tief frei).
            Tuerspitzen offen: links (-.22, .28), rechts (3.46, .16).
  Frei      vor dem Schrank x .2..3.0, y -1.6..1.1 (Teppich um (1.65, .02), 1.15 x .82); elf Naepfe bei y 1.26, Luecke x 1.3..2.0.
  Sonst     Schreibtisch x -1.1..0.1, y 1.78..2.36 (Platte .745), Stuhl (-.6, 1.58), Nachttisch (-1.36, 2.12), Hocker (-3.46, -.3), Hausschuhe y -.12, Regal links y -2.5..-1.0,
            Fussball (-1.0, -.1).

ANKER (k.actor welt: '<name>')
  Boden     mitte (.1,-.7) links (-1,-.6) rechts (2.6,-.7) vorne (.3,-1.7) vorschrank (1.65,.1) = Lotte, schrankkante (1.75,1.08) vorbett (-1.35,.75) bettfuss (-2.55,-.45)
            tuer (3.2,-.95) schreibtisch (-.55,1.15) fenster (.05,1.45)
  Schrank   schrank / schrank_sitz (1.75,1.78/1.80,.27) = auf der Matratze; schoss (1.75,1.58,.5) = Heft
  Tiere     fach1-3 linker Turm unten/mitte/oben (x .7), fach4-6 rechter Turm (x 2.8), fach7 / fach9 / fach8 Hutfach links / Mitte / rechts (z 1.87),
            fach10 auf der Kleiderstange (1.55,1.9,1.777), fach11 auf dem Schrankdach links (1.15,1.77,2.365). Zusammen elf Plaetze.
  Bett      bett_links (-2.98,1.97,.74), bett_rechts (-2.12,1.97,.74) = Kopfmitte auf dem Kissen; deckenkante (-2.55,1.74,.68); bettkante (-1.77,1.0,.62) = Sitzhoehe

FAHRTEN
  a1 Totale: belegtes Bett -> Schwenk zum Schrank (k.weg(0) = nur Bett, k.weg(1) = nur Schrank)   a2 Bett halbnah   a3 Schrank halbnah schraeg   a4 Totale, ganzer Raum
  a5 tief (1,0 m) schraeg von links, Figuren vor Fenster/Schrank   a6 Schrank nah, DU mit Tieren
  b1 Totale, Lotte vor dem Schrank   b2 ueber Lottes Schulter in den Schrank   b3 aus dem Schrank heraus: Regalturm links, DU von hinten rechts, Lotte draussen (Kamera steht hinter der ausgeblendeten Rueckwand)   b4 von oben aufs Heft
  b5 Gesicht DU nah   b6 Bett abends   b7 DUs Augen: Lotte frontal, ohne Schrankrahmen (DU nicht im Bild)
"""


def _F(id, *S, **k):
    fahrt('e3b_zimmer', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 3 if '--final' in sys.argv else 0, **k})


if ANSICHT == 'a':
    _F('a1', ((1.5, -2.5, 1.62), (-2.3, 1.1, .82), 27), ((1.1, -2.75, 1.58), (-1.1, 1.5, .92), 27), ((.6, -2.85, 1.52), (.45, 1.6, .98), 27), ((.35, -2.6, 1.45), (1.6, 1.7, 1.05), 27))
    _F('a2', ((-1.0, -1.5, 1.62), (-2.5, 1.5, .78), 30), ((-1.3, -1.2, 1.56), (-2.52, 1.55, .8), 30))
    _F('a3', ((.35, -1.75, 1.42), (1.72, 1.7, 1.08), 27), ((.75, -1.55, 1.38), (1.75, 1.7, 1.08), 27))
    _F('a4', ((-.5, -3.2, 1.7), (-.2, 1.2, .98), 22), ((.0, -3.1, 1.62), (-.1, 1.2, .98), 22))
    _F('a5', ((-.75, -2.35, 1.0), (1.15, 1.5, .84), 29), ((-.45, -2.2, 1.0), (1.2, 1.5, .84), 29))
    _F('a6', ((.95, -.75, 1.2), (1.75, 1.75, .98), 27), ((1.15, -.62, 1.16), (1.75, 1.75, .96), 27))
if ANSICHT == 'b':
    _F('b1', ((-.6, -2.75, 1.45), (1.35, 1.2, .98), 27), ((-.15, -2.7, 1.38), (1.45, 1.2, .98), 27))
    _F('b2', ((.95, -1.05, 1.5), (1.8, 1.75, .82), 28), ((1.08, -.95, 1.46), (1.8, 1.75, .82), 28))
    _F('b4', ((1.2, .62, 1.3), (1.75, 1.6, .5), 36), ((1.3, .7, 1.26), (1.75, 1.6, .5), 36))
    _F('b5', ((1.1, .3, 1.08), (1.8, 1.8, .98), 38), ((1.22, .42, 1.06), (1.8, 1.8, .98), 38))
    _F('b6', ((-.95, -1.35, 1.6), (-2.45, 1.6, .8), 30), ((-1.15, -1.2, 1.55), (-2.48, 1.6, .8), 30))
    vierte_wand()
    _F('b7', ((2.1, 1.75, 1.12), (1.4, -1.2, .68), 25), ((1.98, 1.65, 1.1), (1.42, -1.2, .68), 25))
    rueckwand_weg()
    _F('b3', ((2.62, 3.32, 1.24), (1.5, 0, .84), 27), ((2.5, 3.2, 1.2), (1.5, 0, .84), 27))
