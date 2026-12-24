"""Kapitel 09 katzen, Keller: vom Gesicht (nur unterste Matratze) zurueck in die Totale mit allen dreien."""
if ANSICHT == 'nacht':
    fahrt('e2b_keller', 'e2b_kat2', [dict(pos=a, ziel=b, linse=l) for a, b, l in (((-1.95, -1.1, .42), (-1.4, .2, .36), 38), ((-1.95, -1.9, .66), (-1.2, .2, .44), 32), ((-1.55, -2.8, .97), (-.7, .3, .57), 28.5), ((-.9, -3.7, 1.3), (-.1, .5, .74), 26))], flicken=4 if '--final' in sys.argv else 1)
