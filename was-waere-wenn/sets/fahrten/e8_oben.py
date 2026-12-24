"""Kamerafahrten e8_oben (Folge 8, REGIE.md 3.2). Steht alles; Kamera und Ziel auf demselben x, damit +y im Bild oben ist."""
def _rand(an):
    for o in RAND:
        o.hide_render = not an
    bpy.context.view_layer.update()
_G = [(2.7, 3.2, 0, 1.58, -100, '#8a2f3f'), (4.7, 4.5, 0, 1.75, 60, '#4a6a9a'), (1.0, 5.2, 0, 1.8, -60, '#5a8a5a'), (5.1, 3.0, 0, 1.75, 180, '#a07a4a'), (.5, 2.1, 0, 1.7, 10, '#6a5a9a')]
_v = ANSICHT
fahrten('e8_oben', {
    _v + '_tief': ([((2.4, 2.6, 42.4), (2.4, 3.6, 0), 26)], _G, {'vorher': lambda: _rand(True), 'nachher': lambda: _rand(False)}),
    _v + '_platz': ([((2.7, 2.6, 42.4), (2.7, 3.2, 0), 46)], _G, {'vorher': lambda: _rand(False)}),
    **({'t_kreis': ([((2.7, 2.6, 42.4), (2.7, 3.2, 0), 84), ((2.7, 2.6, 42.4), (2.7, 3.2, 0), 92)], _G, {'vorher': lambda: _rand(False)})} if _v == 't' else {})})
