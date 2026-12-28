"""Fahrten Wohnzimmer, Folge 9. l_ = Stehlampe an, f_ = nur der Fernseher (l_ und f_ nie im selben Aufruf). Boden z 0.
GEPRUEFTE STANDORTE: DU (-.4, .5); auf dem Sofa (-.9, 1.3), Sitz .46 (y 1.75 schneidet das Polster die Beine ab). PAPA sitzt im Sessel (.42, 1.36), Sitz .44, aufgestanden (.2, .95). WIEBKE (-.55, -.6), in f_tv (-.3, -.6): deckt das ganze Bild.
Lampe (.95, 1.9), Schirm z 1.62 (Lichtquelle fuer Schatten). Schattenwand x -3.48, y .2 .. 2.4 frei, Mitte (-3.48, .75).
Ein echter Schatten von DU faellt nur dann dorthin, wenn DU bei etwa (-.9, 1.3) steht; von (-.4, .5) aus ginge er auf y -2.7 neben die Tuer. Der sitzende Schatten der Geschichte wird also gezeichnet.
Bild des Fernsehers 1.1 x .65 m, Mitte (0, -3.57, .98), zeigt nach +y; Ecken als Anker tv_lu, tv_ru, tv_ro, tv_lo (im Bild links/rechts unten/oben, wenn man davor steht: links = x +.55, rechts = x -.55)."""
_l = [P(DU, -.4, .5), P(PAPA, .42, 1.36, .02, 'sitz')]
_f = [P(DU, -.9, 1.75, .04, 'sitz'), P(WIEBKE, -.55, -.6)]


def F(id, a, b, linse, weg=None, art=0, puppen=(), vorher=None):
    S = [(a, b, linse)]
    if weg:
        S.append(((ran if art == 0 else quer)(a, b, weg), b, linse))
    Q('e9_wohnzimmer', id, *S, puppen=puppen, vorher=vorher)



def durchsicht():
    bpy.context.view_layer.update()
    for o in bpy.context.scene.objects:
        if o.type in ('MESH', 'CURVE', 'FONT') and grenzen(o)[1][0] > 2.2:
            o.visible_camera = False


def freie_seite():                                       # Moebel dicht vor der Kamera rechts (nur fuer die Kamera weg)
    bpy.context.view_layer.update()
    for o in bpy.context.scene.objects:
        if o.type in ('MESH', 'CURVE', 'FONT') and grenzen(o)[0][0] > 1.7:
            o.visible_camera = False


if AN9:
    F('l_tot', (2.7, -2.9, 1.65), (-1.4, .9, 1.05), 26, .5, 0, _l)
    F('l_wand', (.6, -.9, 1.45), (-3.4, .7, 1.2), 28, None, 0, ())
    F('l_papa', (1.9, -1.2, 1.45), (.1, 1.3, 1.15), 31, .2, 0, _l)
else:
    F('f_sofa', (.7, -1.6, 1.2), (-.8, 1.9, .95), 30, .4, 0, _f[:1])
    F('f_film', (-.95, -1.15, 1.2), (-.02, -3.57, .98), 34, .2, 0, ())
    F('f_prof', (3.25, -.6, 1.35), (-.6, -.9, 1.0), 22, .3, 1, _f)
    F('f_e9b_prof', (3.25, -1.0, 1.35), (-.6, -1.25, 1.0), 22, None, 0, _f, freie_seite)          # allein rechnen! 10 Z10 bis 12: wie f_prof, aber der ganze Fernseher im Bild (Teil B)
    F('f_tv', (-.45, 3.2, 1.5), (0, -3.5, .95), 34, .3, 1, [_f[0], P(WIEBKE, -.3, -.6)], durchsicht)          # zuletzt: Rueckwand fuer die Kamera unsichtbar
