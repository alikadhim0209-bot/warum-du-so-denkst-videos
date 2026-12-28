"""Fahrten kleine Ecken (Folge 11)."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e11_klein', ANSICHT)
A = ANSICHT
if A in ('bad', 'badu'):
    # tuer: DU an der Badtuer (Klinke dran, Tuer auf, 03), langsam heran
    _F('tuer', *zug((.72, -2.7, 1.5), (-.1, 0, 1.05), (.45, -2.1, 1.42), (-.03, 0, 1.08), 25, 2), puppen=[P(DU, .15, -.75)])
    # klinke: nah auf Hand und Klinke, seitlich
    _F('klinke', *zug((-1.0, -1.35, 1.3), (-.2, 0, 1.03), (-.72, -1.05, 1.22), (-.28, 0, 1.03), 32, 2), puppen=[P(DU, .3, -.6)])
    # waschbecken: von der Tuer ins Bad, DU am Spiegel
    _F('waschbecken', *zug((-.55, -.45, 1.5), (1.0, -1.7, 1.05), (-.25, -.65, 1.45), (1.05, -1.6, 1.08), 26, 2), puppen=[P(DU, .62, -1.25)])
elif A == 'umkleide':
    # beutel: heran an den Turnbeutel auf der Bank
    _F('beutel', *zug((.75, -2.9, 1.45), (-.4, -.1, .8), (.15, -1.75, 1.15), (-.42, -.1, .72), 27, 2), puppen=[P(DU, .75, -.6)])
    # tuer: DU guckt aus der Tuer herein
    _F('tuer', *zug((-.7, -2.8, 1.45), (.85, 0, 1.05), (-.1, -2.2, 1.4), (1.0, 0, 1.1), 26, 2), puppen=[P(DU, .95, -.4)])
    # quer: an der Bankreihe entlang, Haken unscharf vorn
    _F('quer', *zug((-1.35, -3.2, 1.35), (.2, 0, 1.0), (.55, -3.2, 1.35), (.35, 0, 1.0), 25, 3), puppen=[P(DU, .55, -.7)])
elif A == 'schrank':
    # heraus: DUs Blick aus dem Kleiderschrank, Ehepaar guckt rein (03)
    _F('heraus', *zug((.0, 1.75, 1.38), (0, -4, 1.05), (.0, 1.25, 1.36), (0, -4, 1.12), 24, 2), puppen=[P(NILS, -.4, -1.35), P(BECKER, .42, -1.4)], ohne=gruppen('rueck', 'hinten'))
    # ueberdu: ueber DUs Schulter
    _F('ueberdu', *zug((.6, 1.95, 1.8), (-.35, -2, 1.1), (.42, 1.75, 1.74), (-.3, -2, 1.12), 26, 2), puppen=[P(DU, .1, .55, .08), P(NILS, -.55, -1.2), P(BECKER, .3, -1.3)], ohne=gruppen('rueck', 'hinten'))
elif A == 'moebel':
    # hinein: Ehepaar von hinten, DU steht zwischen den Kleidern
    _F('hinein', *zug((-.6, -4.6, 1.6), (.05, .4, 1.15), (-.25, -3.5, 1.5), (0, .4, 1.15), 27, 2), puppen=[P(DU, 0, .45, .08), P(NILS, -.95, -1.3), P(BECKER, .95, -1.35)])
    # kreis: im Bogen um den offenen Schrank
    _F('kreis', *kreis(0, .1, 3.6, -122, -66, 1.45, 1.15, 28, 5), puppen=[P(DU, 0, .45, .08), P(NILS, -.95, -1.1)])
elif A in ('dusche', 'duschezu'):
    # tot: Frau Becker am Waschbecken, Dusche rechts, langsam heran (05)
    _F('tot', *zug((-1.0, -2.8, 1.5), (.45, 0, 1.05), (-.7, -2.35, 1.45), (.55, 0, 1.1), 24, 2), puppen=[P(BECKER, -1.0, -1.0), P(DU, .8, -.6, .1)])
    # duscher: nah auf den Vorhang, DU guckt heraus
    _F('duscher', *zug((-.25, -2.75, 1.4), (.82, -.6, 1.15), (.15, -2.35, 1.36), (.82, -.6, 1.2), 30, 2), puppen=[P(DU, .8, -.65, .1)])
    # becker: Gegenblick aus der Dusche auf Frau Becker (Anklopfen!)
    _F('becker', *zug((.9, -.28, 1.55), (-.9, -1.7, 1.15), (.72, -.45, 1.5), (-.9, -1.7, 1.2), 25, 2), puppen=[P(BECKER, -.85, -1.55)], ohne=gruppen('vorhang'))
elif A == 'klo':
    # besetzt: auf die Tuer zu, dahinter ruft es (03, 15)
    _F('besetzt', *zug((-.85, -2.75, 1.5), (.05, .1, 1.05), (-.45, -1.95, 1.42), (.02, .1, 1.1), 26, 2), puppen=[P(DU, .2, -.7)])
    # hinein: durch die offene Tuer auf den Sitz
    _F('hinein', *zug((.3, -2.0, 1.45), (0, 1.3, .85), (.12, -1.1, 1.35), (0, 1.3, .9), 27, 2))
    # heraus: vom Klo aus auf die Tuer (DU guckt herein), Rueckwand ausgeblendet
    _F('gang', *zug((1.5, -2.2, 1.4), (-.3, 0, 1.1), (.6, -2.5, 1.42), (-.15, 0, 1.1), 26, 3), puppen=[P(DU, .1, -.6)])
elif A == 'paris':
    # tot: Eiffelturm, Strasse, Baeckerei, Schwenk zur Tuer (05)
    _F('tot', *zug((-3.1, -5.5, 1.7), (-1.6, 0, 1.95), (-2.3, -4.9, 1.6), (.35, 0, 1.6), 24, 4), puppen=[P(DU, 2.0, -.9)])
    # auslage: an Broten und Torten vorbei
    _F('auslage', *zug((-.75, -2.1, 1.35), (.1, .3, 1.1), (1.3, -2.0, 1.35), (1.0, .3, 1.12), 28, 3), puppen=[P(DU, 1.75, -.75)])
    # tuer: DU kommt mit der Tuete aus der Ladentuer
    _F('tuer', *zug((.4, -3.7, 1.45), (2.2, 0, 1.2), (1.0, -3.0, 1.4), (2.3, 0, 1.2), 28, 2), puppen=[P(DU, 2.3, -.7)])
    # turm: DU am Bistrotisch, hinten der Turm
    _F('turm', *zug((-2.2, -4.4, 1.35), (-2.6, 4, 2.0), (-2.0, -3.8, 1.35), (-2.6, 4, 2.1), 27, 2), puppen=[P(DU, -1.45, -1.3)])
elif A in ('oma', 'omal'):
    # tot: Haus in der Daemmerung, langsam heran (11)
    _F('tot', *zug((1.5, -6.4, 1.6), (-.5, 0, 1.4), (.9, -4.9, 1.45), (-.6, 0, 1.35), 25, 2), puppen=[P((1.3, '#f2b63c'), -.05, -.75), P(DU, .75, -1.35, -.1)])
    # klopf: Ole klopft, ganz leise; Fenster daneben im Bild
    _F('klopf', *zug((.95, -2.9, 1.3), (-.6, 0, 1.2), (.65, -2.45, 1.25), (-.65, 0, 1.22), 29, 2), puppen=[P((1.3, '#f2b63c'), -.05, -.7)])
    # fenster: am Fenster geht das Licht an
    _F('fenster', *zug((-.4, -3.0, 1.35), (-1.5, 0, 1.45), (-.8, -2.3, 1.38), (-1.52, 0, 1.48), 32, 2))
elif A == 'zimmerk':
    # spalt: Licht faellt durch den Spalt auf den Boden, langsam zur Tuer (04)
    _F('spalt', *zug((-.55, -3.5, 1.2), (.2, -.1, .75), (-.25, -2.7, .95), (.35, -.1, .65), 26, 2))
    # keil: Nahfahrt auf den Holzkeil unter der Tuer
    _F('keil', *zug((-.35, -1.7, .6), (.58, -.2, .14), (.05, -1.1, .36), (.58, -.22, .08), 34, 2))
    # bett: vom Kissen aus, Kind im Bett, hinten der Lichtspalt
    _F('bett', *zug((-.2, -3.3, 1.3), (-1.5, -.8, .7), (.1, -2.9, 1.2), (-1.35, -.8, .72), 27, 2))
else:
    # tot: ganzes Zimmer, DU kommt mit dem Paket herein (04)
    _F('tot', *zug((1.45, -3.6, 1.5), (-.4, 0, .9), (1.0, -3.1, 1.42), (-.35, 0, .95), 24, 2), puppen=[P(DU, .55, -.95)])
    # paket: tief ueber den Boden unters Bett (Karton als Probe)
    _F('paket', *zug((.9, -2.35, .5), (-1.6, -1.55, .28), (.1, -2.0, .32), (-1.7, -1.5, .2), 27, 2), puppen=[P(DU, -.75, -1.15)], ohne=[o for o in __import__('bpy').data.objects if o.type == 'MESH' and len(o.data.polygons) == 24 and len(o.data.vertices) == 240])  # ohne die Deckensterne: flach gesehen stehen sie schwarz ueber die Kante
    # tuer: DU vor der eigenen Tuer
    _F('tuer', *zug((-.6, -2.9, 1.4), (.9, 0, 1.08), (-.05, -2.35, 1.38), (.95, 0, 1.12), 27, 2), puppen=[P(DU, .8, -.7)])
    # bett: DU sitzt auf dem Bett, Bogen davor
    _F('kreis', *kreis(-1.1, -1.4, 2.5, -62, -8, 1.3, .95, 28, 5), puppen=[P(DU, -1.0, -1.45)])
# ---- Teil C (Kap. 15) ----
if A == 'zimmer':
    # c_bett: DU pfeift am Bett vorbei, der Karton schaut darunter hervor
    _F('c_bett', *zug((1.65, -2.75, .8), (-1.3, -1.6, .66), (1.4, -2.35, .78), (-1.3, -1.5, .66), 24, 2), puppen=[P(DU, -.9, -1.55)])
    # c_schoss: DU auf der Bettkante, Karton auf dem Schoss, langsam heran
    _F('c_schoss', *zug((1.35, -2.2, 1.3), (-1.08, -1.42, 1.13), (.8, -1.95, 1.27), (-1.08, -1.42, 1.17), 31, 2), puppen=[P(DU, -1.1, -1.4)])
if A == 'zimmern':                                                  # Teil B, Kap. 08 (nachts)
    # b_bett: quer durchs Zimmer auf das Bett, bis dicht an das Gesicht auf dem Kissen
    _F('b_bett', *zug((.3, -2.25, 1.32), (-1.74, -1.3, .74), (-.62, -1.5, 1.08), (-1.74, -.98, .72), 29, 3), puppen=[P(DU, -1.74, -1.0, -.6)])
# ---- Teil B, Kap. 11 (E11_ZU=oma) ----
if A in ('oma', 'omal'):
    # b_klopf: von der Seite an der Hauswand entlang, Ole an der Tuer, DU daneben, links hinten das Fenster
    _F('b_klopf', *zug((2.0, -1.75, 1.32), (-.75, -.62, 1.02), (1.72, -1.95, 1.28), (-.8, -.6, 1.04), 27, 2), puppen=[P((1.27, '#f2b63c'), .1, -.5), P(DU, -.95, -1.35, -.1)])
    # b_tor: gerade auf den Hauseingang, nur als Blick durch die Schultuer
    _F('b_tor', *zug((.1, -4.4, 1.35), (-.2, 0, 1.2), (.1, -4.1, 1.35), (-.2, 0, 1.2), 24, 2))
# ---- Teil C (Kap. 15) ----
if A == 'zimmer':
    # c_bett: DU pfeift am Bett vorbei, der Karton schaut darunter hervor
    _F('c_bett', *zug((1.65, -2.75, .8), (-1.3, -1.6, .66), (1.4, -2.35, .78), (-1.3, -1.5, .66), 24, 2), puppen=[P(DU, -.9, -1.55)])
    # c_schoss: DU auf der Bettkante, Karton auf dem Schoss, langsam heran
    _F('c_schoss', *zug((1.35, -2.2, 1.3), (-1.08, -1.42, 1.13), (.8, -1.95, 1.27), (-1.08, -1.42, 1.17), 31, 2), puppen=[P(DU, -1.1, -1.4)])
if A == 'zimmerk':
    # a_keil (Kap. 04): dicht am Boden vor dem Spalt, ohne den gebauten Keil (den zeichnet die Szene)
    _F('a_keil', *zug((.02, -1.2, .46), (.6, -.2, .07), (.2, -.92, .36), (.59, -.22, .05), 34, 2), ohne=gruppen('keil'))
# ---------- Teil A, Kapitel 03 und 05 ----------
if A == 'umkleide':
    # a_ring: nah auf das Schloss der Ankunftstuer von der Umkleideseite (03, Regel)
    _F('a_ring', *zug((.35, -1.55, 1.3), (1.12, 0, .98), (.55, -1.2, 1.2), (1.2, 0, .96), 31, 2), puppen=[P(DU, 1.75, -.5)])
elif A == 'zimmer':
    # a_schublade: ueber das Bett auf die Schublade im Nachttisch (03)
    _F('a_schublade', *zug((-1.72, -2.05, 1.42), (-.82, -.4, .62), (-1.5, -1.65, 1.28), (-.88, -.4, .58), 28, 2), puppen=[P(DU, -.42, -.8)])
elif A == 'oma':
    # a_klappe: tief vor der fremden Haustuer, Katzenklappe (03)
    _F('a_klappe', *zug((-1.0, -2.5, .72), (.1, 0, .5), (-.65, -1.9, .55), (.08, 0, .46), 28, 2))
elif A == 'dusche':
    # a_tot / a_duscher: wie tot und duscher, aber ohne Vorhang (den zieht die Engine, Kapitel 05)
    _F('a_tot', *zug((-1.0, -2.8, 1.5), (.35, 0, 1.05), (-.8, -2.45, 1.46), (.45, 0, 1.08), 24, 2), puppen=[P(BECKER, -1.0, -1.0), P(DU, .8, -.6, .1)], ohne=gruppen('vorhang'))
    _F('a_duscher', *zug((-.25, -2.75, 1.4), (.82, -.6, 1.15), (.15, -2.35, 1.36), (.82, -.6, 1.2), 30, 2), puppen=[P(DU, .8, -.65, .1)], ohne=gruppen('vorhang'))
# ---- Teil C (Kap. 17) ----
if A == 'zimmerk':
    # c_keil: der Keil von schraeg oben, bildfuellend; Dreieck zeigt wie bei den drei Keilen am Leuchtturm im Bild nach unten (Ueberblendung)
    _F('c_keil', *zug((.44, -1.08, .6), (.55, -.24, .05), (.5, -.86, .5), (.56, -.24, .04), 36, 2))
# ---- Folge 14, Teil C, Kapitel 08 vorgarten: DUs Bett und der Wecker auf dem Nachttisch (-1.10, -.31, .485), Nacht und Morgen gleich ----
if A in ('zimmern', 'zimmer'):
    _F('c8_wecker', *zug((-1.00, -1.10, .80), (-1.12, -.30, .575), (-1.04, -.90, .74), (-1.12, -.30, .575), 34, 2))
    _F('c8_schalter', *zug((-1.02, -.88, .68), (-1.10, -.31, .555), (-1.05, -.76, .64), (-1.10, -.31, .545), 36, 2))
    _F('c8_bett', *zug((-.85, -3.15, 1.42), (-1.52, -.7, .92), (-1.05, -2.75, 1.36), (-1.55, -.7, .95), 29, 2), puppen=[P(DU, -1.74, -.75, .1)])
    _F('c8_kissen', *zug((-.42, -2.55, 1.30), (-1.55, -.62, 1.00), (-.56, -2.30, 1.27), (-1.56, -.62, 1.02), 29, 2), puppen=[P(DU, -1.74, -.75, .1)])

# ---------- Folge 16, Kapitel 09 (Teil G): Oma am Bett, Nacht und Morgen, gleiche Kamera ----------
if A in ('zimmern', 'zimmer'):
    _F('g_bett', *zug((1.15, -1.75, 1.2), (-1.6, -1.45, .62), (.75, -1.65, 1.12), (-1.6, -1.42, .64), 28, 2), puppen=[P((1.0, '#7fb0dc'), -1.7, -1.4, .5), P((1.6, '#3f9360'), -.82, -1.5, -.5)])
