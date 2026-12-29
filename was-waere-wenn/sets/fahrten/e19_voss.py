"""Fahrten bei Vossens und hinueber (Folge 19). Standorte im Kopf von sets/e19_voss.py. Teile A, B, C haengen unten an."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e19_voss', ANSICHT)
VO, HV, KI = (1.68, '#5f8f5f'), (1.9, '#b9cbe0'), (1.5, '#2f6b4f')
_fv, _hv = P(VO, 1.36, .22, 0, 'sitz'), P(HV, -.16, .18, 0, 'sitz')
if ANSICHT in 'vw':
    _F('tisch', *zug((-.35, -2.75, 1.6), (.55, .5, .98), (-.05, -2.2, 1.5), (.58, .45, .98), 28, 3), puppen=[_fv, _hv])          # alle drei Plaetze, Fenster dahinter
if ANSICHT == 'd':
    _F('hinueber', *zug((-.38, -.4, 1.6), (-.12, 6.7, 1.45), (-.36, 1.6, 1.5), (-.4, 8.4, 1.4), 32, 4, 37))                      # aus unserer Kueche durch beide Fenster, langsam heran
    import bpy
    bpy.context.view_layer.update()
    _mp19 = [o for o in bpy.context.scene.objects if o.type == 'MESH' and abs(o.matrix_world.translation.x + .025) < .02 and abs(o.matrix_world.translation.y - 6.7) < .02 and o.dimensions.z > 1.2 and o.dimensions.x < .12]   # Mittelpfosten, stand vor Herrn Voss' Gesicht
    _F('nah', *zug((-.42, 2.75, 1.72), (-.42, 8.45, 1.22), (-.42, 3.6, 1.72), (-.42, 8.45, 1.2), 40, 2), ohne=_mp19)                               # schon draussen: Tisch der Vossens durch ihr Fenster
# ---- Teil C, Kapitel 10 (w = Freitagnachmittag) und 12 (v = Abend) ----
if ANSICHT == 'w':
    _F('e19c_tisch', *zug((-.75, -2.7, 1.7), (.45, .55, .95), (-.45, -2.25, 1.62), (.48, .55, .95), 27, 3), puppen=[_fv, _hv])
    _F('e19c_stuhl', *zug((1.02, -.95, 1.38), (.3, 1.05, 1.02), (.94, -.72, 1.36), (.3, 1.05, 1.02), 28, 2), puppen=[P(KI, .02, 1.3)])
    _F('e19c_herr', *zug((1.0, -1.15, 1.36), (-.1, .2, 1.26), (.9, -1.0, 1.34), (-.1, .2, 1.26), 32, 2), puppen=[_hv])
if ANSICHT == 'v':
    _F('e19c_pudding', *zug((-.2, -1.75, 1.45), (.6, .45, .95), (.0, -1.45, 1.4), (.62, .45, .95), 28, 3), puppen=[_fv, _hv])
# ---- Teil B, Kapitel 07 (d = DUs Kueche am Abend): DU auf dem hinteren Stuhl (-.7, .94), Mama steht rechts am Tisch (.5, .45) ----
if ANSICHT == 'd':
    _F('e19b_tisch', *zug((-.1, -2.55, 1.6), (-.3, .6, 1.02), (-.15, -2.1, 1.52), (-.3, .6, 1.04), 28, 2))
    _F('e19b_drei', *zug((-.42, 4.55, 2.55), (-.4, 8.5, .98), (-.42, 5.05, 2.6), (-.4, 8.5, .95), 36, 2), ohne=_mp19)        # vor Vossens Fenster, von oben auf die drei Teller
    _F('e19b_tuer', *zug((-1.75, -1.35, 1.5), (.35, 1.25, 1.05), (-1.62, -1.2, 1.48), (.4, 1.3, 1.06), 27, 2))        # DU klopft vorn, Mama geht zur Tuer
    _F('e19b_hand', *zug((-.15, -1.3, 1.42), (-.25, .55, .97), (-.18, -1.12, 1.38), (-.25, .55, .97), 30, 2))
if ANSICHT == 'd':
    _F('e19c_mama', *zug((.95, -2.45, 1.55), (-.35, .6, 1.02), (.7, -2.05, 1.5), (-.38, .6, 1.02), 28, 3), puppen=[P(VO, .12, 1.02)])       # Mama deckt den dritten Teller (12)
# ---- Teil A, Kapitel 04 ----
if ANSICHT == 'v':
    _F('sosse', *zug((-.55, -1.75, 1.5), (.62, .5, 1.02), (-.3, -1.45, 1.44), (.62, .5, 1.02), 28, 2), puppen=[_hv, P(VO, 1.2, .75)])                    # Frau Voss steht rechts und giesst auf den dritten Teller
    _F('teller', *zug((.3, -.72, 1.4), (.62, .3, .74), (.42, -.5, 1.28), (.62, .3, .74), 33, 2))                                                   # nah auf Braten, Salat, Pudding
    _F('ruecken', *zug((.62, -2.75, 1.5), (.64, .4, 1.16), (.63, -2.3, 1.46), (.64, .4, 1.18), 31, 2), puppen=[P(VO, 1.1, -.62), P(HV, .2, -.62)])        # beide Ruecken verdecken den Stuhl
    _F('rufen', *zug((1.35, -1.05, 1.55), (.12, 2.5, 1.5), (1.15, -.75, 1.53), (.1, 2.5, 1.52), 33, 2), puppen=[P(MAMA, .1, 7.45, .4)])                 # durch beide Fenster: Mama ruft herueber
    _F('fvoss', *zug((.05, -.95, 1.35), (1.15, .32, 1.08), (.2, -.75, 1.3), (1.12, .35, 1.06), 31, 2), puppen=[_fv])                                   # Frau Voss nah, Hand neben dem dritten Teller
if ANSICHT == 'd':
    _F('mama', *zug((.72, -.55, 1.5), (-.32, 1.75, 1.45), (.55, -.25, 1.48), (-.32, 1.75, 1.47), 31, 2), puppen=[P(MAMA, -.35, 1.6)])                    # Mama vor unserem Fenster, dahinter Vossens
    _F('spalt', ((-.42, .75, 1.72), (-.42, 8.4, 1.24), 34), ((-.42, 1.35, 1.72), (-.42, 8.38, 1.2), 50), ((-.42, 1.95, 1.72), (-.42, 8.36, 1.17), 78))                   # auf den dritten Teller, Gardine malt die Engine bei y 2.33
    _F('teller', *zug((-.42, 4.85, 2.44), (-.42, 8.36, 1.17), (-.42, 5.25, 2.36), (-.42, 8.36, 1.19), 104, 2, 118))                                  # sehr nah auf den dritten Teller, ueber die Lehne hinweg; Gardine malt die Engine dicht vor der Kamera
    _F('uebt', *zug((.35, -2.35, 1.35), (-1.05, .3, 1.15), (.1, -2.0, 1.3), (-1.08, .3, 1.17), 29, 2), puppen=[P(DU, -1.36, .22, .5)])                   # 05: DU steht auf dem Stuhl und uebt
