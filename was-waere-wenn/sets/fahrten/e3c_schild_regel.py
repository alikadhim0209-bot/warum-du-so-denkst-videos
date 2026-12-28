"""Kapitel 02 'regel': das Ortsschild am Tag (Ansicht b). Schild vorn links, dahinter Dorf, Turm frei rechts der Mitte."""
if ANSICHT == 'b':
    fahrt('e3c_schild', 'b_stadt', [dict(pos=(4.5, 2.95, 1.5), ziel=(-6, 4.75, 2.05), linse=28), dict(pos=(4.0, 2.98, 1.5), ziel=(-6, 4.7, 2.05), linse=28)], flicken=2 if '--final' in sys.argv else 0)
