"""Kamerafahrten e16_keller (Folge 16). Name der Fahrt: <name>_<ansicht>, z. B. hoch_f; Ordner build/fahrten/e16_keller_hoch_f.
Zeile: 'name': ([(kamera, ziel, linse), ...], [testfiguren], (gruppen, die fuer diese Fahrt unsichtbar sind)).   Testfigur (nur mit E7_PROBE=<ordner>): (x, y, z, hoehe, blick, farbe)
Neue Fahrt: unten im eigenen Block mit F({...}); if ANSICHT == 'f': nur fuer einen Zustand."""
from e8_g2hilfe import F as _F0


def aus(namen, weg):
    halb = ('lampions', 'birne', 'gelaender')                            # nur unsichtbar, Licht und Schatten bleiben; Waende und Decke dagegen ganz weg, sonst ist es dahinter dunkel
    for o in gruppen(*namen):
        if o.type != 'LIGHT':
            if any(o in G.get(h, ()) for h in halb):
                o.visible_camera = not weg
            else:
                o.hide_render = weg
    if 'elf_tritt' in namen:                                             # nie zwei Elfen im Bild: ohne elf_tritt steht die Zahl auf der Stirnseite
        for o in gruppen('elf_stirn'):
            o.hide_render = not weg
    if 'schachtl' in namen:                                              # aufgeschnitten: Waende ueber der Kellerdecke schliessen das Bild nach oben
        for o in gruppen('oberbau'):
            o.hide_render = not weg
        bpy.context.scene.view_settings.exposure += .15 if weg else -.15


def F(D):
    E = {}
    for n, (S_, P_, *R_) in D.items():
        w = tuple(R_[0]) if R_ else ()
        E[n + '_' + ANSICHT] = (S_, P_, {'vorher': lambda w=w: aus(w, True), 'nachher': lambda w=w: aus(w, False)})
    _F0('e16_keller', E, **({'flicken': 6} if '--final' in sys.argv else {}))


_s = lambda k, h, c='#e8a92e', b=-90: (0, .27 * (k - .5), -.22 * k, h, b, c)     # Testfigur auf Stufe k
_kr = lambda y, b=90: (0, y, -2.2, .5, b, '#e8a92e')                             # krabbelndes Baby: .5 hoch
SEITE = ('luke', 'schachtl', 'wvl', 'wange', 'lampions', 'birne')               # links aufgeschnitten: Blick auf alle Stufen
F({
    'hoch': ([((.12, 4.75, -1.2), (0, .7, -.42), 23), ((.08, 4.35, -1.22), (0, .7, -.34), 23)], [_s(2, 1.35, b=90)]),
    'runter': ([((.38, -.95, 1.5), (-.42, 3.5, -1.3), 25), ((.36, -.6, 1.45), (-.48, 3.6, -1.35), 25)], [_s(5, 1.1)]),
    'seite': ([((-2.1, 2.95, -.35), (.05, .75, -.2), 19), ((-1.85, 2.78, -.35), (.05, .75, -.2), 19)], [_s(1, 1.6, '#d8432f'), _s(5, 1.25)], SEITE),      # Stufe 0 bis 5: Koepfe frei ueber dem Handlauf
    'seite2': ([((-1.45, 4.6, -.45), (-.05, 1.9, -1.12), 23), ((-1.2, 4.4, -.45), (-.05, 1.9, -1.12), 23)], [_s(5, 1.25), _s(9, .85, '#d8432f')], ('lampion1', 'lampion15')),      # Stufe 5 bis 10: Koepfe frei neben Handlauf und Pfosten, nichts aufgeschnitten
    'tot': ([((.1, 2.35, -.72), (-.25, 6.6, -1.45), 20), ((.05, 2.7, -.78), (-.25, 6.7, -1.45), 20)], [(.0, 5.6, -2.2, 1.45, -90, '#e8a92e')]),
    'boden': ([((.42, 7.22, -2.02), (.02, 3.0, -1.86), 24), ((-.36, 7.22, -2.02), (-.02, 3.0, -1.86), 24)], [_kr(4.9)]),
    'kante': ([((.3, 9.05, -1.62), (.0, 7.3, -2.02), 26), ((.12, 8.85, -1.66), (.0, 7.3, -2.02), 26)], [_kr(7.05)], ('elf_tritt',)),
    'kante2': ([((-.42, 5.85, -.5), (.05, 7.55, -2.1), 27), ((-.3, 6.0, -.52), (.05, 7.58, -2.12), 27)], []),
    'regal': ([((-.7, 3.0, -1.1), (-2.7, 2.85, -1.3), 26), ((-.9, 2.6, -1.12), (-2.7, 2.85, -1.28), 26)], [(-2.15, 3.45, -2.2, 1.62, 180, '#3f6fc0')]),
    'platte': ([((-1.98, 6.3, -1.02), (-1.72, 7.1, -1.4), 34), ((-1.88, 6.42, -1.06), (-1.72, 7.1, -1.4), 34)], []),
    'ballon': ([((-.35, 3.75, -1.2), (.95, 5.1, -1.35), 32), ((-.15, 3.85, -1.22), (.95, 5.1, -1.33), 32)], []),
    'rundgang': ([((-.2, 2.75, -.95), (-1.6, 5.0, -1.35), 22), ((.05, 3.5, -.98), (-1.7, 5.9, -1.35), 22), ((.0, 4.35, -1.02), (-1.6, 7.0, -1.3), 22), ((-.05, 5.0, -1.05), (-.6, 7.4, -1.3), 22), ((-.35, 5.3, -1.08), (.7, 7.3, -1.32), 22), ((-.6, 5.25, -1.08), (1.4, 5.9, -1.35), 23), ((-.6, 4.95, -1.1), (1.2, 5.05, -1.4), 25)], []),
    'oben': ([((.25, 2.75, -.27), (0, 5.3, -1.98), 22), ((.15, 3.0, -.27), (0, 5.55, -1.98), 22)], [_kr(5.0)]),
    'fuenf': ([((-1.75, 1.85, -.42), (.3, 1.2, -.62), 27), ((-1.5, 1.8, -.42), (.3, 1.2, -.62), 27)], [_s(5, 1.1, b=20)], ('gelaender',) + SEITE),
    'fuenfu': ([((-.3, 3.45, -1.3), (.12, 1.2, -.72), 30), ((-.22, 3.15, -1.24), (.12, 1.2, -.72), 30)], [_s(5, 1.1, b=20)]),
})
# ---- eigene Fahrten der Teile F und G in e16_keller_f.py und e16_keller_g.py (gleiche Namen: F, _s, _kr, SEITE, ANSICHT, ANKER ...) ----
for _t in 'fg':
    _pg = os.path.join(ROOT, 'sets', 'fahrten', 'e16_keller_%s.py' % _t)
    if os.path.exists(_pg):
        exec(compile(open(_pg).read(), _pg, 'exec'), globals())
