"""Kapitel 09 post (ep03-nein-verboten/shots3d/09_post.js), Fahrten po*. Auto (Seitenansicht, faehrt nach +y) immer von Osten nach Westen gefilmt: rechts im Bild = +y.
po1 Gehweg vor T1, po2 schraeg zurueck ueber die Fahrbahn (Filz, vier Verlobte), po3 Strasse hinunter (Gespraech), po4 Ecke mit Auto (x = 1), po5 Totale die Strasse hinunter bis zum Teich, po6 Teich mit Auto bei (0, 39.3)"""


def _po(id, *S):
    if will(id):
        f = '--final' in sys.argv
        fahrt('e3c_strasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], flicken=2 if f else 0, samples=6 if f else 3)


_po('po1', ((.1, 3.6, 1.35), (-4.6, 4.7, 1.25), 28), ((.0, 4.5, 1.35), (-4.6, 5.5, 1.25), 28))
_po('po2', ((2.4, 9.2, 1.4), (-3.2, 2.2, 1.25), 28), ((1.95, 9.0, 1.38), (-3.3, 2.2, 1.25), 28))
_po('po3', ((-.9, 3.0, 1.35), (-.1, 20, 1.3), 28), ((-.4, 3.1, 1.35), (.1, 20, 1.3), 28))
_po('po4', ((7.3, .1, 1.45), (-2, 1.1, 1.15), 28), ((6.8, .3, 1.42), (-2, 1.3, 1.15), 28))
_po('po5', ((.55, -5.4, 2.6), (-.05, 30, .75), 42), ((.35, -4.6, 2.55), (-.05, 30, .75), 42))
_po('po6', ((6.2, 38.0, 1.85), (-1, 39.6, .7), 28), ((5.975, 38.15, 1.8), (-1, 39.65, .7), 28), ((5.75, 38.3, 1.75), (-1, 39.7, .7), 28))
