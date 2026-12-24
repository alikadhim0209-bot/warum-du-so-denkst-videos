"""Kapitel 09 katzen, Strasse am Samstag. Buehne vor Frau Sommers Haus: DU (-8.95, .5) auf dem Handwagen, Pelin (-7.5, .5), Frau Sommer (-6.2, .1), Laterne (-5.2, -1.05)."""
if ANSICHT == 'tag':
    FK_ = 4 if '--final' in sys.argv else 1
    def KA(id, *S): fahrt('e2b_strasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], flicken=FK_)
    KA('e2b_kata', ((-4.9, -5.0, 1.75), (-7.9, 1.5, 1.05), 26), ((-5.5, -4.8, 1.7), (-7.8, 1.5, 1.05), 26))      # Ankunft, Laterne vorn rechts
    KA('e2b_katt', ((-7.4, -6.0, 2.3), (-9.0, 3.2, .95), 23))                                                  # Totale, steht (dreimal)
    KA('e2b_katv', ((-7.3, -4.0, 1.5), (-7.5, .4, 1.15), 30), ((-6.95, -3.0, 1.35), (-6.9, .3, 1.0), 30))        # zu dritt -> Verkauf zu zweit
    KA('e2b_katd', ((-7.4, -2.0, 1.55), (-8.75, .5, 1.4), 32), ((-7.75, -1.2, 1.6), (-8.85, .5, 1.5), 32))       # nah an DU
    # tief an der Katzenreihe entlang; Reserve deckt den linken unteren Bildrand ab
    fahrt('e2b_strasse', 'e2b_katr', [dict(pos=a, ziel=b, linse=30) for a, b in (((-10.1, -.7, .42), (-10.5, 1.8, .36)), ((-10.5, -.85, .52), (-10.93, 1.8, .45)), ((-10.9, -1.0, .65), (-11.35, 1.8, .55)), ((-11.3, -1.15, .8), (-11.68, 1.8, .68)), ((-11.7, -1.3, .95), (-12.0, 1.8, .8)))], reserve=[dict(pos=(-10.8, -1.1, .7), ziel=(-11.6, .8, .2), linse=26)], flicken=FK_)
    KA('e2b_katk', ((-10.35, 4.7, .66), (-10.55, 7.2, .52), 40))                                              # Katzenklappe, steht
    KA('e2b_katz', ((-5.75, -2.9, 1.5), (-5.45, -.9, 1.45), 32))                                              # Suchzettel an der Laterne samt Frau Sommer, steht
