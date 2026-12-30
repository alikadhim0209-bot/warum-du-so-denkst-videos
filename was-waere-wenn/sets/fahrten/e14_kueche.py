"""Fahrten der Kueche (Folge 14). c_ = Teil C, b_ = Teil B (bitte am Ende anfuegen)."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e14_kueche', ANSICHT)
PAPA = (1.85, '#8fc4e8')
# ---- Teil B (Kap. 02) ----
if ANSICHT == 'n':
    # b_leit: LEITBILD "Lecker" (gleicher Aufbau in 05 und 07): Papa links mit der Dose, DU rechts
    _F('b_leit', *zug((.35, -2.35, 1.5), (.35, .5, 1.22), (.35, -1.95, 1.48), (.35, .5, 1.24), 28, 2), puppen=[])
# ---- Teil B, Kapitel 02 gurke (jede Fahrt nur in den Ansichten, die 02 braucht) ----
if ANSICHT in 'hmn':     # b_uhr: u 0 = Kuechentuer mit Uhr daneben, u 1 = Uhr gross. In h, m, n dieselbe Kamera (Zeitraffer durch Ueberblenden)
    _F('b_uhr', ((.35, -1.35, 1.45), (1.25, 2.2, 1.18), 27), ((.62, -.45, 1.62), (1.26, 2.3, 1.62), 30), ((.92, .45, 1.95), (1.27, 2.4, 2.1), 36), ((1.05, .95, 2.2), (1.27, 2.45, 2.38), 42), puppen=[P(PAPA, 1.25, 1.5)])
if ANSICHT == 'h':       # b_zeile: an der Kuechenzeile entlang auf Papa (-.72, 1.6), hinten Herd, Haube, Kuehlschrank; u 0 ganz, u 1 nah
    _F('b_zeile', *zug((1.45, -1.3, 1.4), (-1.05, 1.85, 1.0), (.55, .35, 1.5), (-.85, 1.75, 1.34), 29, 4, 33), puppen=[P(PAPA, -.72, 1.6)])
if ANSICHT in 'hn':      # b_brett: von oben auf das Brett (-.72, 2.04, .92)
    _F('b_brett', *zug((-.62, 1.60, 1.50), (-.72, 2.03, .92), (-.69, 1.70, 1.44), (-.72, 2.04, .92), 38, 2), puppen=[])
if ANSICHT in 'mn':      # b_du: DU am Tisch (1.1, .15), hinten Tuer und Waschmaschine
    _F('b_du', *zug((-.35, -1.15, 1.3), (1.1, .5, 1.08), (.2, -.72, 1.22), (1.12, .3, 1.12), 30, 3, 33), puppen=[P(DU, 1.1, .15)])
if ANSICHT == 'n':
    _F('b_vier', *zug((.45, -1.75, .95), (-.35, .6, .78), (-.15, -1.15, 1.0), (-.6, .6, .85), 30, 3), puppen=[P((1.02, '#4f7fb8'), -.05, .3), P((1.3, '#8fc4e8'), -.85, .5)])
    _F('b_kuehl', *zug((-2.2, -.15, 1.45), (-3.0, 1.8, 1.37), (-2.42, .1, 1.45), (-3.03, 1.8, 1.4), 35, 2), puppen=[])
    _F('b_spuele', *zug((1.05, -1.1, 1.4), (.4, 1.7, 1.08), (.7, -.35, 1.42), (.42, 1.7, 1.2), 29, 3), puppen=[P(PAPA, .05, 1.55), P(DU, .92, 1.35)])
# ---- Teil C, Kapitel 07 sonntag (Ansicht a, Sonntagabend) ----
if ANSICHT == 'a':
    _c7d, _c7p = P(DU, .95, .5), P(PAPA, -.35, .5)
    _F('c7_schrank', *zug((.95, -.95, 1.5), (-.75, 1.9, 1.5), (.7, -.7, 1.52), (-.75, 1.9, 1.55), 29, 2), puppen=[P(PAPA, -.55, 1.45)])
    _F('c7_leit', *zug((.35, -2.35, 1.5), (.35, .5, 1.22), (.35, -1.95, 1.48), (.35, .5, 1.24), 28, 2), puppen=[_c7d, _c7p])
    _F('c7_strahlt', *zug((.95, -1.05, 1.42), (-.35, .5, 1.42), (.75, -.8, 1.44), (-.33, .5, 1.45), 30, 2), puppen=[_c7p])
    _F('c7_knack', *zug((.22, -1.45, 1.30), (.72, 1.4, 1.36), (.30, -1.2, 1.30), (.70, 1.4, 1.38), 29, 2), puppen=[_c7d])
    _F('c7_fenster', *zug((-.35, -.75, 1.80), (.1, 2.5, 1.62), (-.28, -.4, 1.78), (.12, 2.5, 1.66), 30, 2), puppen=[P(DU, -.5, 1.42)])
    _F('c7_weiss', *zug((-1.35, 1.80, 1.32), (.75, .92, 1.17), (-1.15, 1.75, 1.30), (.75, .95, 1.19), 30, 2), puppen=[P(DU, .34, 1.4), P(PAPA, 1.45, -.1)])
# ---- Teil C, Kapitel 08 vorgarten ----
if ANSICHT in ('k', 'm') and 'c8_' in sys.argv[sys.argv.index('--fahrt') + 1]:
    def _c8box(x0, x1, y0, y1, z0, z1):
        """Alle Objekte, deren Huelle ganz in diesem Kasten liegt."""
        L = []
        for o in bpy.data.objects:
            if o.type in ('MESH', 'CURVE'):
                e = [o.matrix_world @ Vector(c) for c in o.bound_box]
                if all(x0 < q.x < x1 and y0 < q.y < y1 and z0 < q.z < z1 for q in e):
                    L.append(o)
        return L
    bpy.context.view_layer.update()
    for _o in _c8box(1.4, 2.5, .1, 1.15, .742, 1.0) if ANSICHT == 'm' else _c8box(-.85, -.1, 2.2, 2.6, .9, 1.6):
        _o.hide_render = True                                   # m: Obst und Becher vom Tisch; k: Toepfe und Kochloeffel vor der linken Scheibe
if ANSICHT == 'k':
    # c8_scheibe: schraeg auf das beschlagene Fenster, DU links davor auf dem Hocker (-.80, 1.70, .45)
    _F('c8_scheibe', *zug((1.10, .55, 1.52), (-.38, 2.3, 1.40), (.95, .85, 1.52), (-.36, 2.35, 1.42), 26, 2), puppen=[P(DU, -.86, 1.70, .42)])
    # c8_rechne: nah auf die Schrift
    _F('c8_rechne', *zug((.62, 1.25, 1.52), (-.28, 2.46, 1.44), (.45, 1.42, 1.50), (-.27, 2.46, 1.43), 30, 2), puppen=[P(DU, -.86, 1.70, .42)])
    # c8_plan: Fahrplan (Oberkante (-3.035, 1.772, 1.19)), dann hinueber zu Papas Zeichnung (-3.285, 1.772, 1.155)
    _F('c8_plan', ((-2.72, .52, 1.26), (-3.10, 1.78, 1.05), 36), ((-2.90, .82, 1.18), (-3.06, 1.78, 1.02), 36), ((-3.18, 1.05, 1.12), (-3.25, 1.78, 1.04), 36))
    # c8_vorplan: vom Kuehlschrank zurueck auf DU
    _F('c8_vorplan', *zug((-3.40, 1.62, 1.42), (-2.60, .10, 1.12), (-3.30, 1.45, 1.38), (-2.62, .10, 1.14), 29, 2), puppen=[P(DU, -2.62, .10)])
elif ANSICHT == 'm':
    # c8_dose: leere Kueche, heran an den Tisch mit der Dose
    _F('c8_dose', *zug((-.35, -1.35, 1.55), (1.70, 1.0, 1.0), (.55, -.55, 1.30), (1.90, .75, .92), 27, 3), puppen=[P(DU, 1.95, 2.35)])
    # c8_haken: DU in der Tuer, links an der Wand die beiden Haken (1.25, 2.47, 1.66)
    _F('c8_haken', *zug((.42, -.05, 1.42), (1.60, 2.4, 1.30), (.66, .38, 1.42), (1.50, 2.4, 1.38), 29, 2), puppen=[P(DU, 1.95, 2.3)])
# ---- Teil C, Kapitel 11 pullover (Ansicht l): Papa und DU an der Vorderseite des Tischs, y -.16, Blick +y. Obst und Becher sind fuer dieses Kapitel weggeraeumt. Block bleibt am Dateiende ----
if ANSICHT == 'l':
    def _ecken(o):
        return [o.matrix_world @ Vector(c) for c in o.bound_box]

    def _c11frei():
        bpy.context.view_layer.update()
        for o in bpy.data.objects:
            if o.type in ('MESH', 'CURVE') and not o.hide_render:
                e = _ecken(o); x0, x1, y0, y1, z0, z1 = min(q.x for q in e), max(q.x for q in e), min(q.y for q in e), max(q.y for q in e), min(q.z for q in e), max(q.z for q in e)
                if z0 > .742 and z1 < 1.0 and x0 > 1.4 and x1 < 2.5 and y0 > .1 and y1 < 1.15:
                    o.hide_render = True                                          # Obstschale, Becher, Streumuster oben auf dem Tisch
    _c11w = sys.argv[sys.argv.index('--fahrt') + 1]
    if 'c11' in _c11w or _c11w == 'alle':
        _c11frei()
        _hin = [o for o in bpy.data.objects if o.type in ('MESH', 'CURVE') and (lambda e: min(q.y for q in e) > .95 and min(q.x for q in e) > 1.2)(_ecken(o))]   # hinterer Stuhl, Tuer, Wand hinter der Kamera
        _c11p = [P(DU, 1.56, -.16, .34), P(PAPA, 2.40, -.16)]
        _F('c11_ruecken', *zug((1.05, -3.1, 1.62), (1.72, .5, 1.30), (1.45, -2.45, 1.55), (1.80, .5, 1.28), 26, 3), puppen=_c11p)
        _F('c11_bretter', *zug((2.12, 1.52, 1.62), (1.98, .30, .80), (1.88, 1.40, 1.56), (1.96, .28, .82), 30, 3), puppen=_c11p, ohne=_hin)
        _F('c11_beide', *zug((1.80, 2.75, 1.42), (1.98, -.1, 1.14), (1.95, 2.35, 1.40), (1.99, -.1, 1.15), 28, 3), puppen=_c11p, ohne=_hin)
        _F('c11_du', *zug((2.15, 1.75, 1.32), (1.60, -.14, 1.22), (2.02, 1.55, 1.30), (1.60, -.14, 1.22), 30, 2), puppen=_c11p, ohne=_hin)
        _F('c11_papa', *zug((1.55, 1.90, 1.42), (2.28, -.14, 1.18), (1.66, 1.68, 1.38), (2.26, -.14, 1.17), 29, 2), puppen=_c11p, ohne=_hin)
        _F('c11_gurke', *zug((1.40, .98, .93), (1.72, .24, .795), (1.50, .82, .90), (1.71, .24, .795), 33, 2), puppen=[], ohne=_hin)
# ---- Kurzgeschichte Licht (k09, hochkant): Kueche nachts (k) und morgens (m)
if ANSICHT in 'km':
    for _i, (_a, _za, _b, _zb, _li) in {'k9_kue': ((-.3, -2.7, 1.6), (.7, 1.8, 1.05), (-.1, -2.2, 1.55), (.8, 1.8, 1.05), 25),
            'k9_boden': ((.3, -1.6, 1.9), (.4, .6, 0), (.35, -1.2, 1.8), (.45, .9, 0), 27)}.items():
        fahrt('e14_kueche', _i + ANSICHT, [{'pos': _a, 'ziel': _za, 'linse': _li}, {'pos': _b, 'ziel': _zb, 'linse': _li}], flicken=0 if '--final' not in sys.argv else 4)
