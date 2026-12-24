"""Kamerafahrten im Haus der Familie, Obernicken (Folge 3, Teil B). Masse in Metern: x = rechts, y = nach hinten, z = hoch.

UNTEN, Ansichten a (Tag), o (Haustuer weit offen), d (dunkel, alles zu) - gleiche Masse, gleiche Anker:
  Raum        x -4.2..3.4, y -4.3..2.8 (Rueckwand), Decke 2.7; ueber der Treppe offen bis in den 1. Stock.
  Freier Boden  x -2.6..2.3, y -3.4..1.6 (4,9 x 5 m). Teppich darin x -2.65..1.55, y -.3..1.4 (flach).
  Haustuer    Mitte x 1.0, 1,1 x 2,12 m, in der Rueckwand y 2.8..3.1; rot-orange wie aussen in obernicken.py; Baender rechts (x 1.55), Klinke links (x .56, z 1.06), geht nach AUSSEN auf.
              Trittstein bis y 3.7, dahinter Marktplatz mit Boden z = -.17 (gegenueber ab y 19.8: Post, Luecke mit Himmel, Zahnarzt, Zoohandlung; Farben wie obernicken.py).
  Fenster     Mitte x 2.45, 1,1 x 1,17 m, Unterkante z .98. a/o: Laeden aussen offen. d: Fluegel nach innen offen, Laeden zu, heller Spalt bei x 2.45, y 3.07, z 1.0..2.1.
  Treppe      an der linken Wand, steigt nach hinten: x -4.2..-3.05, erste Stufe bei y -1.75, 15 Steigungen zu .19 hoch / .27 tief, oben z 2.85.
              Stufen 1-5 sind breiter (bis x -2.79) und ohne Gelaender: zum Sitzen. Gelaender ab Stufe 6 bei x -3.09.
  Verschlag   offen zum Flur zwischen y .65 und 2.2 (Vorhang ab 2.2), innen x -4.2..-3.05, Kopfhoehe vorn 1,4 m, hinten 2,3 m. Am Boden frei: x -3.9..-3.1, y .85..2.1.
  Moebel      Garderobe an der Rueckwand x -2.9..0.15 (Jacken bis y 2.4, Schuhe bis y 2.2), Schirme (.19, 2.18), Koffer rechts x > 2.7, y .1..1.7, Feldbett x 2.6..3.35, y -2..-.1 (Liegehoehe .48), Notenstaender (3.03, 2.12) und (-2.72, .3).
  Anker       mitte (-.6,-.5)  links (-2,-.6)  rechts (1.4,-.5)  tuer (1,2.15)  vortuer (1,4.3,-.17)  fenster (2.35,2.2)  treppe (-3.35,-2.25)  unterdertreppe (-3.55,1.6)
              stufe1..stufe14 (-3.62, -1.75+(i-.5)*.27, i*.19): stufe2 y -1.345 z .38, stufe3 y -1.075 z .57, stufe5 y -.535 z .95
              chor1..4 vordere Reihe y .45, x -2.05 -1.29 -.53 .23; chor5..8 hintere Reihe y 1.2, x -2.43 -1.67 -.91 -.15
OBEN, Ansicht b (z = 0 ist der Fussboden im 1. Stock):
  Raum        x -4.2..2.7, y -2.7..2.8, Decke 2.65. Treppenloch links x -4.2..-3.05, y -1.85..2.03, Gelaender bei x -2.99.
  Badtuer     Mitte x .1, 1,0 x 2,1 m, Rueckwand y 2.8, Lichtspalt unten, Schild BAD auf z 1.03, Klinke x .5 z 1.06.
  Freier Boden  x -2.7..2.2, y -2.5..1.6. Davor/daneben Stapel: links x -1.5..-.55, rechts x .65..1.6 (y > 1.8), Stuhl (-1.7, 2.28).
  Anker       badtuer (.1,2.25)  vorbad (.1,1.35)  mitte (-.4,.2)  links (-1.6,.9)  rechts (1.45,.8)  treppenkopf (-2.55,2.2)  treppe (-3.62,2.4)  riegel (.5,2.8,.97)

FAHRTEN (Name = e3b_haus_<id>)
  a1 Totale schraeg von rechts vorn | a2 Blick zur Haustuer | a3 Blick auf die Treppe | a4 Gegenrichtung: von der Haustuer in den Flur | a5 halbnah Mitte/Chor
  a6 von schraeg oben, von der Treppe | a7 nah auf Stufe 3 (Lotte) | a8 nah, Gegenschuss von der Treppe in den Flur
  o1 Totale | o2 auf die offene Tuer zu (Sturm nach draussen) | o3 seitlich in der Naehe der Tuer
  d1 Totale | d2 Fensterladen-Spalt nah | d3 unter die Treppe | d4 halbnah Mitte/Chor im Dunkeln | d5 vom Fenster zurueck in den Flur
  b1 Totale schraeg von rechts | b2 nah auf die Badtuer | b3 Gegenrichtung von der Badtuer in den Flur | b4 von links am Gelaender vorbei"""


def _F(id, *S, **k):
    fahrt('e3b_haus', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 4 if '--final' in sys.argv else 1, **k})


def _still(L):
    for _o in L:
        _o.visible_shadow = _o.visible_diffuse = _o.visible_glossy = False


def _hinten():
    """Vierte Wand unten: Kuechentuer, Bilder, Kommode mit Kram"""
    gegenwand(YV + .02, 8.4, H, mat(C_WAND, noise=.05, noise_scale=1.5), sockel=mat(C_SOCK, .7, noise=.05), sockelh=.9, leiste=mat(C_LEIS, .5), tuer=(1.5, mat('#c9803c', .55)),
              bilder=[(-.2, 1.4, .6, .46, '#8fd3f0'), (-1.0, 1.5, .44, .56, '#ffd9a0'), (-2.9, 1.5, .6, .5, '#a9dfa8')])
    with_alt = set(bpy.data.objects)
    _hell = mat('#f6c391', .9)
    _q = quads([(XL + .1 + i * .26, .98, XL + .2 + i * .26, H) for i in range(29) if not (.86 < XL + .15 + i * .26 < 2.14)], YV + .024, _hell)
    place(lambda: (box(0, 0, 0, 1.3, .42, .82, woodv('#b5703a'), .02), [box(0, -.215, z, 1.16, .02, .22, woodv('#c98748'), .012) for z in (.08, .33, .58)], [ball(s * .3, -.24, z + .11, .02, MESS(), sub=2) for s in (-1, 1) for z in (.08, .33, .58)]), -1.75, YV + .26, 0, 180)
    place(lambda: koffer(.6, .22, .36, '#d9573f', aufk=1), -1.55, YV + .26, .82, 176)
    place(lambda: hut('#4f8a5a', '#f3b92e', 0), -2.2, YV + .28, .82)
    place(lambda: koffer(.7, .26, .3, '#3f6fd1'), .3, YV + .22, 0, 180); place(lambda: koffer(.6, .22, .3, '#f3b92e'), .33, YV + .22, .26, 184)
    _still([o for o in bpy.data.objects if o not in with_alt])


if ANSICHT == 'a':
    _F('a1', ((2.75, -3.8, 1.6), (-.75, 1.0, 1.05), 24), ((1.85, -3.6, 1.55), (-.75, 1.0, 1.05), 24))
    _F('a2', ((-.9, -1.9, 1.5), (1.0, 2.8, 1.12), 28), ((-.35, -1.0, 1.45), (1.05, 2.8, 1.12), 28))
    _F('a3', ((-.3, -3.5, 1.35), (-3.0, -.2, 1.05), 28), ((-1.0, -3.3, 1.25), (-3.3, -.4, 1.0), 28))
    _F('a5', ((.1, -2.2, 1.4), (-.8, .9, 1.2), 32), ((-.7, -2.2, 1.4), (-.9, .9, 1.2), 32))
    _F('a7', ((-1.6, -3.3, 1.35), (-3.45, -.95, 1.12), 36), ((-2.1, -3.3, 1.3), (-3.5, -.95, 1.12), 36))
    _hinten()
    _F('a4', ((1.5, 2.2, 1.6), (-1.1, -2.2, 1.0), 25), ((.8, 2.1, 1.55), (-1.1, -2.2, 1.0), 25))
    _F('a6', ((-2.9, .5, 2.52), (.5, .1, .6), 24), ((-2.88, -.1, 2.45), (.5, .2, .6), 24))
    _F('a8', ((-2.7, .3, 1.65), (-.3, -1.5, 1.0), 28), ((-2.65, -.3, 1.6), (-.2, -1.5, 1.0), 28))
if ANSICHT == 'o':
    _F('o1', ((2.75, -3.8, 1.6), (-.55, 1.0, 1.05), 24), ((1.9, -3.5, 1.55), (-.35, 1.0, 1.08), 24))
    _F('o2', ((.35, -2.3, 1.5), (1.0, 2.8, 1.15), 27), ((.85, -.5, 1.45), (1.05, 3.2, 1.15), 27))
    _F('o3', ((-.7, -.6, 1.45), (1.15, 2.9, 1.15), 28), ((-.1, -.3, 1.45), (1.15, 2.9, 1.15), 28))
if ANSICHT == 'd':
    _F('d1', ((2.75, -3.8, 1.6), (-.55, 1.0, 1.05), 24), ((1.9, -3.5, 1.55), (-.35, 1.0, 1.08), 24))
    _F('d2', ((1.15, .75, 1.5), (2.5, 3.0, 1.5), 32), ((1.5, 1.2, 1.52), (2.5, 3.0, 1.52), 32))
    _F('d3', ((-.7, .1, 1.35), (-3.6, 1.65, .8), 28), ((-1.3, .45, 1.2), (-3.65, 1.65, .75), 28))
    _F('d4', ((.1, -2.2, 1.4), (-.8, .9, 1.2), 32), ((-.7, -2.2, 1.4), (-.9, .9, 1.2), 32))
    _hinten()
    _F('d5', ((2.5, 2.3, 1.6), (-.9, -1.6, 1.0), 26), ((1.9, 2.2, 1.55), (-1.1, -1.6, 1.0), 26))
if ANSICHT == 'b':
    _F('b1', ((2.2, -2.3, 1.55), (-.55, 2.3, 1.05), 25), ((1.4, -2.3, 1.5), (-.4, 2.4, 1.05), 25))
    _F('b2', ((-.55, -.5, 1.4), (.15, 2.8, 1.12), 30), ((-.35, -.1, 1.38), (.15, 2.8, 1.15), 30))
    _F('b4', ((-2.6, -1.5, 1.55), (.2, 2.4, 1.0), 28), ((-1.9, -1.4, 1.5), (.2, 2.4, 1.0), 28))
    gegenwand(YVO, 8.4, HO, mat('#8fc0b0', noise=.05, noise_scale=1.5), sockel=mat('#d9805a', .7, noise=.05), leiste=mat(C_LEIS, .5), tuer=(-1.6, mat('#e27a9a', .55)), bilder=[(-.4, 1.4, .6, .5, '#ffd9a0'), (.6, 1.5, .46, .56, '#8fd3f0'), (1.5, 1.4, .6, .46, '#f6b8c4')])
    _alt = set(bpy.data.objects)
    place(lambda: koffer(.7, .26, .4, '#a8683a'), .1, YVO + .28, 0, 180); place(lambda: koffer(.6, .22, .36, '#8a5fd0', aufk=1), .12, YVO + .28, .26, 186)
    place(lambda: paar('#d9573f'), 1.0, YVO + .3, 0, 180); place(lambda: paar('#3f6fd1'), 1.35, YVO + .3, 0, 175); place(lambda: paar('#6b3a1c'), 1.7, YVO + .3, 0, 185)
    _still([o for o in bpy.data.objects if o not in _alt])
    _F('b3', ((.9, 2.35, 1.6), (-.9, -1.7, .95), 25), ((.35, 2.4, 1.55), (-.9, -1.7, .95), 25))
