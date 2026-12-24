"""Kamerafahrten Kartenraum + Schulflur (Folge 2, Kapitel "null"), Kennung e2c_null1..9.
Der Raum ist rundum zu: Fuer Totalen steht die Kamera ausserhalb, die Wand hinter ihr ist dann nur fuer diese Fahrt ausgeblendet."""
_FIN, _WILL = '--final' in sys.argv, sys.argv[sys.argv.index('--fahrt') + 1].split(',')


_BEL = bpy.context.scene.view_settings.exposure


def _K(id, *S, ohne=(), **k):
    if 'alle' not in _WILL and id not in _WILL:
        return
    ohne = [o for L in ohne for o in L if not o.hide_render]
    for o in ohne:
        o.visible_camera = False
    schatten = [o for o in ohne if o in VORN.o and o.visible_shadow]
    for o in schatten:
        o.visible_shadow = False
    fahrt('e2c_kartenraum', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 5 if _FIN else 0, 'exposure': _BEL, **k})
    for o in ohne:
        o.visible_camera = True
    for o in schatten:
        o.visible_shadow = True


bpy.context.view_layer.update()
_TRENN = [o for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVE', 'FONT') and o not in HINTEN.o and min((o.matrix_world @ Vector(c)).x for c in o.bound_box) > -.32 and max((o.matrix_world @ Vector(c)).z for c in o.bound_box) > .012]   # Trennwand, Tuer, Flur (Boden bleibt)

if ANSICHT == 'a':
    _K('e2c_null1', ((-3.05, -1.75, 1.5), (-.75, .72, 1.0), 28), ((-2.62, -1.42, 1.42), (-.7, .68, 1.0), 28), ohne=[VORN.o])               # Totale schraeg zur Tuer, langsam heran
    _K('e2c_null2', ((-1.5, -1.85, 1.42), (-.5, .5, 1.08), 30), ((-1.2, -1.75, 1.4), (-.46, .5, 1.1), 30), ohne=[VORN.o])             # nah an der Tuer, Klopfen im Profil
    _K('e2c_null3', ((.95, -.15, 1.5), (-1.75, .8, 1.0), 29), ((.6, .0, 1.45), (-1.75, .8, 1.0), 29), ohne=[_TRENN])                       # von der Tuer in den Raum, Held frontal
    _K('e2c_null4', ((-.3, -.98, 2.42), (-1.85, .93, .76), 26), ((-.5, -.8, 2.3), (-1.85, .93, .72), 26), ohne=[VORN.o])       # von schraeg oben, einsam
    _K('e2c_null9', ((2.25, .05, 1.45), (.1, .72, 1.08), 28), ((2.0, .15, 1.4), (.1, .76, 1.08), 28), exposure=-.02)                                     # Flur: Tuer aussen mit Klinke und Bord (Handy)
if ANSICHT == 'b':
    _K('e2c_null5', ((.12, -4.0, 1.38), (-.3, 1, 1.24), 28))                                                                             # Schnittbild Totale (steht)
    _K('e2c_null6', ((-.75, -3.15, 1.35), (-.6, 1, 1.13), 30), ((.0, -3.15, 1.35), (.0, 1, 1.13), 30), ((.7, -3.15, 1.35), (.5, 1, 1.13), 30))   # Schnittbild, gleitet nach rechts zum Hausmeister
if ANSICHT == 'c':
    _K('e2c_null7', ((-2.75, -1.5, 1.45), (-.3, .62, 1.02), 28), ((-2.5, -1.2, 1.4), (-.3, .6, 1.02), 28), ohne=[VORN.o])                    # offene Tuer mit Licht, aus dem Raum
    _K('e2c_null8', ((1.42, .66, 1.6), (-1.6, .5, .98), 28), ((1.12, .61, 1.56), (-1.6, .5, .98), 28))                                   # vom Flur ueber die Schulter durch die Tuer auf den Helden
