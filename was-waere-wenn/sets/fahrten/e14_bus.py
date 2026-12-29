"""Fahrten im Bus (Folge 14, Teil C). f = innen, h = Haltestelle davor, l = der Lauf."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e14_bus', ANSICHT)
PAPA, BECK = (1.85, '#8fc4e8'), (1.6, '#e2557a')
_du, _pa, _be = P(DU, -4.25, .58, .36), P(PAPA, -4.33, -.62, .36, 'sitz'), P(BECK, -2.1, .53, .36, 'sitz')
if ANSICHT == 'f':
    _li, _heck, _fr, _ka, _re, _st = gruppen('links'), gruppen('heck', 'sitze'), gruppen('front'), gruppen('kabine'), gruppen('rechts'), gruppen('stangen')
    _fa, _rd, _ks = gruppen('frontaussen'), gruppen('raeder'), gruppen('kasse')
    # vorn: aus dem Gang nach vorn, Papa von hinten, DU daneben, Schild und Uhr oben, Strasse voraus
    _F('vorn', *zug((-1.2, .36, 1.95), (-5.2, -.08, 1.72), (-1.9, .30, 1.92), (-5.2, -.06, 1.76), 25, 3), puppen=[_du, _pa])
    # seite: quer von der Fahrerseite: Papa vorn links, DU, dahinter Tuer und Fenster
    _F('seite', *zug((-3.3, -4.3, 1.75), (-4.0, .4, 1.5), (-3.6, -3.7, 1.72), (-4.05, .4, 1.52), 31, 3), puppen=[_du, _pa], ohne=_li + _fa + _rd)
    # du: DU allein nah, schraeg von vorn (Papas Blick), dahinter Fenster und Sitze
    _F('du', *zug((-5.15, -1.15, 1.62), (-4.05, .62, 1.40), (-4.98, -.88, 1.58), (-4.08, .62, 1.42), 30, 3), puppen=[_du], ohne=_li + _ka + _fr + _fa + _rd + _ks)
    # papa: Papa schraeg von vorn (DUs Seite), dahinter Fahrerfenster
    _F('papa', *zug((-5.35, 1.55, 1.70), (-4.35, -.62, 1.62), (-5.2, 1.2, 1.68), (-4.35, -.62, 1.62), 31, 3), puppen=[_pa], ohne=_re + _fr + _fa + _rd + _ks)
    # schild: das Schild, langsam heran
    _F('schild', *zug((-3.92, -.18, 2.22), (-5.22, -.27, 2.45), (-4.05, -.22, 2.26), (-5.22, -.30, 2.47), 34, 3), ohne=_st)
    # uhr: die Uhr vorn, Schild links angeschnitten daneben
    _F('uhr', *zug((-4.25, .22, 2.32), (-5.22, .40, 2.46), (-4.45, .30, 2.38), (-5.22, .42, 2.48), 36, 2), ohne=_st)
    # spiegel: Innenspiegel gross, dahinter die Strasse
    _F('spiegel', *zug((-4.25, -.12, 1.98), (-5.13, .02, 2.19), (-4.4, -.10, 2.02), (-5.13, .02, 2.2), 36, 2), ohne=_st)
    # ampel: zwischen Papa und DU hindurch nach vorn auf die Kreuzung
    _F('ampel', *zug((-2.35, .02, 1.86), (-5.4, .06, 1.74), (-2.85, .04, 1.84), (-5.4, .08, 1.76), 26, 3), puppen=[_du, _pa], ohne=_st)
    # hand: Papas Haende am Lenkrad, tief von der Seite
    _F('hand', *zug((-4.2, .35, 1.75), (-4.95, -.62, 1.16), (-4.25, .2, 1.68), (-4.95, -.62, 1.16), 33, 2), puppen=[_pa], ohne=_ks)
elif ANSICHT == 'h':
    # sprung: DU kommt von links (hinten am Bus) und springt in die Vordertuer
    _F('sprung', *zug((-2.0, 6.7, 1.45), (-3.6, 1.6, 1.35), (-3.7, 5.9, 1.5), (-4.5, 1.2, 1.5), 28, 4), puppen=[P(DU, -4.5, 1.9, .12)])
    # kommt: vom Gehweg hinten auf den wartenden Bus, DU rennt darauf zu
    _F('kommt', *zug((9.6, 4.6, 1.55), (-3.5, 1.4, 1.3), (6.9, 4.2, 1.5), (-3.9, 1.4, 1.35), 30, 4), puppen=[P(DU, 4.8, 3.2, .12)])
else:
    # lauf: Kamera faehrt neben DU her
    _F('lauf', *zug((8.6, -1.7, 1.15), (7.6, 3.4, 1.12), (-.6, -1.5, 1.15), (-1.9, 3.4, 1.12), 27, 5), puppen=[P(DU, 3.0, 3.3, .12)])
    # fuss: tief an der Pfuetze, DU laeuft durchs Bild
    _F('fuss', *zug((-.45, 1.0, .46), (-.95, 3.0, .40), (-.65, 1.1, .44), (-1.15, 3.0, .42), 40, 2), puppen=[P(DU, -1.1, 3.0, .12)])
if ANSICHT == 'f':   # Folge 19, Kapitel 07 (Teil B): DU am Fenster (-2.1, .98), ein Mann setzt sich darauf. Blick vom Gang quer zum Fenster
    _w19 = _li + _ka + _st + gruppen('sitzvorn', 'sitzhinten')
    _F('e19platz', *zug((-4.45, -1.15, 1.6), (-2.2, .62, 1.22), (-4.2, -.95, 1.56), (-2.2, .64, 1.24), 30, 2), ohne=_w19)
    _F('e19platt', *zug((-4.0, -.5, 1.5), (-2.12, .78, 1.46), (-3.85, -.36, 1.48), (-2.12, .8, 1.47), 28, 2), ohne=_w19)
if ANSICHT == 'f':   # Folge 19, Kapitel 03 (Teil A): DU am Fenster (-2.1, .98), Platz am Gang (-2.1, .53): dort sitzt der Mann mit der Zeitung, ANTON steht im Gang (-1.72, -.12). Die Sitze davor (x -2.9) sind ausgeblendet
    def _vorn19():
        L = []; bpy.context.view_layer.update()
        for o in bpy.context.scene.objects:
            if o.type in ('MESH', 'CURVE'):
                q = [o.matrix_world @ Vector(c) for c in o.bound_box]; m = [sum(c[a] for c in q) / 8 for a in range(3)]
                if -3.3 < m[0] < -2.45 and .25 < m[1] < 1.2 and .4 < m[2] < 1.5 and max(c[0] for c in q) - min(c[0] for c in q) < .9: L.append(o)
        return L
    from mathutils import Vector
    _a19 = _li + _ka + _st + gruppen('sitzvorn', 'sitzhinten')
    _v19 = _vorn19()
    for _o in _v19: _o.hide_render = True
    _F('e19a_frei', *zug((-4.5, -1.3, 1.6), (-2.05, .45, 1.22), (-4.1, -1.05, 1.55), (-2.05, .5, 1.24), 28, 2), ohne=_a19)
    _F('e19a_zwei', *zug((-4.0, -.72, 1.5), (-1.98, .5, 1.36), (-3.65, -.45, 1.48), (-2.02, .6, 1.38), 30, 2), ohne=_a19)
    for _o in _v19: _o.hide_render = False
