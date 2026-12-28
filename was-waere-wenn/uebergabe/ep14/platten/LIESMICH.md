# Hintergrundbilder für Vorschaubilder (nur Kulisse)
Die JPGs haben 2016x1134: ringsum 48 bzw. 27 Pixel Reserve. Das Filmbild ist die Mitte, 1920x1080. Angaben: Kamera -> Ziel, Brennweite in mm; darunter der Brot-Aufruf.

- **e14_haus_c7_streich_t.jpg** (07 #15): (-0.2, 0.9, 1.55) -> (2.3, 6.0, 1.75), 26 mm
  `H.brot(k, 'so', { farbe: { k: .272, nass: 1, kraft: 1.08 } })`, dazu Leiter `Q.leiter(k, [2.16, 5.5, 0], 2.15)`, Papa `papaz` bei (2.16, 5.42, .94), blick 100
- **e14_haus_c8_riese_n.jpg** (08 #2): (-6.6, -3.9, 1.5) -> (1.0, 8.0, 3.6), 24 mm
  `H.brot(k, 'so', { L: 4 (am Ende 8), welt: [2.2, 6.45, -.05], neig: 0, farbe: { k: .5 } })`
- **e14_halt_os_flanke.jpg** (09 #16, Anfang der Fahrt, Brot noch weit weg): (19.7, 4.7, 1.65) -> (14.0, 4.58, 1.9), 27 mm
- **e14_halt_os_flanke_nah.jpg** (dieselbe Fahrt, 2 m vor dem Halt, Brot groß): (7.7, 4.7, 1.65) -> (2.0, 4.58, 1.9), 27 mm
  beide: `C.brot(k)` = `H.brot(k, 'so', { neig: -21.5, farbe: { k: .5, nass: 0 }, licht: H.LICHT.a })`
- **e14_halt_pa.png**: der Bus vorn, freigestellt, 1920x1080, liegt im Film über Kulisse und Brot (`C.vorn(k, 'pa')`)
