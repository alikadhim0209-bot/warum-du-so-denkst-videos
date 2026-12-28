"""Teil E: Kapitel 14 lore, 15 sekunde, 16 stoppuhr. Mittag, Tuer 105 Grad offen, Stein gehoben, Riss lang, Papas Auto steht hinten.
Lore (0, 7.42) auf der Schwelle, DU (.72, 6.25), Buergermeister (-1.12, 5.75), Becker (-1.75, 5.35), Papa (-2.35, 5.0), Jule (1.25, 5.65).
_z(ohne=True) = ohne Tuerblatt: dann malt E.blatt(k, winkel) aus shots3d/_teil_e.js das bewegte Blatt (Bild: L_TEXTUR=1, siehe unten)."""
_LG = zustand.__globals__
def _z(ohne=False, t=105, **k):
    v = zustand(12.2, t=t, st=1, r=3, auto=True, **k)['vorher']
    def f():
        v(); _innen()
        for o in _LG['BEWEGT']['blatt'].children_recursive:
            o.hide_render = ohne
        if os.environ.get('L_TEXTUR'):
            _textur()
    return {'vorher': f}
def _innen():
    """Innenseite des Blatts: Querriegel und Klinke (in klomarkt.py ist sie glatt)."""
    G = _LG; e = G['BEWEGT']['blatt']
    if e.get('innen'):
        return
    e['innen'] = 1; alt = set(G['bpy'].data.objects); w = e.rotation_euler.copy(); l = e.location.copy()
    e.rotation_euler = (0, 0, 0); e.location = (0, 0, 0); box, tube, ball = G['box'], G['tube'], G['ball']
    for z in (.3, 1.78):
        box(.54, .065, z, .98, .035, .13, G['EICHE2'], .012)
    box(.95, .06, .92, .1, .025, .3, G['MESSING'], .012); ball(.95, .1, 1.1, .035, G['MESSING'], sub=3); tube([(.95, .1, 1.1), (.95, .15, 1.1), (.86, .155, 1.1), (.8, .15, 1.09)], .018, G['MESSING'])
    for o in set(G['bpy'].data.objects) - alt:
        if o.parent is None:
            o.parent = e
    e.rotation_euler = w; e.location = l; G['bpy'].context.view_layer.update()
def _textur():
    """L_TEXTUR=1 python3 sets/klomarkt.py --view a --fahrt l_auf  -> ep13-ein-klo/bilder/l_blatt_vorn.png und _innen.png (Blatt 1.08 x 2.27 m, 300 px je m)."""
    b = _LG['bpy']; e = _LG['BEWEGT']['blatt']; sc = b.context.scene; w = e.rotation_euler.copy(); weg = [o for o in b.data.objects if o.type in ('MESH', 'CURVE', 'FONT') and not o.hide_render and o not in set(e.children_recursive)]
    for o in weg: o.hide_render = True
    for o in e.children_recursive: o.hide_render = False
    cd = b.data.cameras.new('tx'); cd.type = 'ORTHO'; cd.ortho_scale = 2.27; c = b.data.objects.new('tx', cd); sc.collection.objects.link(c); kam, film = sc.camera, sc.render.film_transparent
    sc.camera = c; sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = 324, 681; sc.render.resolution_percentage = 200; sc.cycles.samples = 48
    sc.render.image_settings.file_format, sc.render.image_settings.color_mode = 'PNG', 'RGBA'; d = os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), '..', 'ep13-ein-klo', 'bilder'); os.makedirs(d, exist_ok=True)
    for n, g in (('vorn', 0), ('innen', 180)):
        e.rotation_euler = (0, 0, math.radians(g)); x = -.55 + (.54 if g == 0 else -.54); c.location = (x, 3, .02 + 1.135); c.rotation_euler = (math.radians(90), 0, 0); b.context.view_layer.update()
        sc.render.filepath = os.path.join(d, 'l_blatt_%s.png' % n); b.ops.render.render(write_still=True)
    raise SystemExit(0)
import math
_L, _D2 = (0, 7.42, 0, 1.48, -90, '#3f6fb8'), (.72, 6.25, 0, 1.58, 120, _D)
_M = [(-1.12, 5.75, 0, 1.62, 50, _B), (-1.75, 5.35, 0, 1.62, 45, _G), (-2.35, 5.0, 0, 1.78, 40, _G)]
_A = [_L, _D2] + _M + [(1.25, 5.65, 0, 1.3, 110, _G)]
F.update({
    # 14
    'l_auf': ([((.55, 4.2, 1.38), (.0, 7.5, 1.28), 31), ((.36, 5.0, 1.36), (.0, 7.5, 1.22), 31)], _A, _z(ohne=True)),            # Tuer geht auf: Lore im Licht
    'l_innen': ([((.42, 8.95, 1.72), (-.15, 5.0, 1.12), 25), ((.30, 8.55, 1.66), (-.15, 5.0, 1.15), 25)], _A, _z()),             # aus dem Klo hinaus: Lore von hinten, davor die ganze Stadt
    'l_lore': ([((.55, 5.55, 1.34), (.01, 7.4, 1.07), 33), ((.44, 5.85, 1.33), (.01, 7.4, 1.10), 33)], [_L], _z()),              # DIE ruhige Nahaufnahme
    'l_lore2': ([((-.14, 5.75, 1.32), (.02, 7.4, 1.12), 36), ((-.06, 6.1, 1.31), (.02, 7.4, 1.15), 36)], [_L], _z()),            # noch naeher, fast frontal
    'l_du': ([((.0, 7.25, 1.44), (.74, 6.2, 1.13), 27), ((.06, 7.12, 1.42), (.74, 6.2, 1.15), 27)], _A[1:], _z()),               # DU, wie Lore ihn sieht
    'l_zwei': ([((2.75, 6.2, 1.36), (.42, 6.86, 1.02), 29), ((2.45, 6.28, 1.35), (.42, 6.86, 1.05), 29)], _A[:2], _z()),               # beide von rechts
    'l_becker': ([((-1.45, 6.85, 1.42), (-1.82, 5.35, 1.18), 29), ((-1.5, 6.68, 1.42), (-1.82, 5.35, 1.2), 29)], _M, _z()),
    'l_drei': ([((.95, 7.0, 1.5), (-1.75, 5.35, 1.12), 27), ((.75, 6.9, 1.5), (-1.75, 5.35, 1.15), 27)], _M, _z()),
    'l_schuhe': ([((-.2, 7.0, 1.35), (-1.2, 5.7, 1.2), 28), ((-.2, 7.0, 1.1), (-1.2, 5.7, .45), 28)], _M, _z()),           # Buergermeister, Schwenk zu den Schuhen
    'l_plan': ([((.95, 5.7, 1.55), (1.5, 7.93, 1.68), 34), ((1.05, 6.0, 1.58), (1.52, 7.93, 1.7), 34)], [], _z()),
    'l_rad': ([((3.3, 5.3, 1.05), (2.55, 7.6, .55), 33), ((3.05, 5.6, .85), (2.75, 7.6, .45), 33)], [], _z()),
    'l_kissen': ([((1.35, 6.0, 1.42), (1.62, 7.25, .5), 34), ((1.42, 6.25, 1.32), (1.62, 7.25, .5), 34)], [], _z()),
    # 15
    'l_hut': ([((.35, 6.75, 1.46), (-1.12, 5.75, 1.18), 29), ((.12, 6.6, 1.45), (-1.12, 5.75, 1.22), 29)], _M, _z()),            # Buergermeister nah
    'l_haende': ([((1.5, 6.75, 1.40), (-11.9, .6, 2.35), 28), ((1.0, 6.55, 1.34), (-11.9, .6, 2.5), 28)], _M, _z()),             # DUs Blick: hinten Rathaus und Schild
    # 16
    'l_wie01': ([((1.62, 6.86, 1.34), (.10, 6.72, 1.20), 29), ((1.44, 6.88, 1.34), (.12, 6.74, 1.22), 29)], [(.05, 6.78, 0, 1.58, 90, _D)] + _M, _z()),  # Kamera wie h_gesicht
    'l_stuhl': ([((.75, 4.9, 1.32), (1.2, 7.3, .88), 30), ((.85, 5.3, 1.28), (1.25, 7.3, .88), 30)], [_D2], _z()),
    'l_zu': ([((.75, 4.6, 1.34), (.75, 7.5, 1.1), 28), ((.8, 5.0, 1.30), (.8, 7.5, 1.05), 28)], [], _z(ohne=True)),
    'l_klick': ([((1.28, 5.35, 1.16), (1.62, 7.1, 1.02), 29), ((1.38, 5.65, 1.14), (1.62, 7.1, 1.04), 29)], [], _z()),
})
# ---- Kapitel 16 (l_c...): Buergermeister als Erster (.08, 6.70), DU dahinter (-.5, 5.95), Lore auf dem Stuhl (1.62, 7.12)
_C = [(-.5, 5.95, 0, 1.58, 60, _D), (.08, 6.70, 0, 1.62, 90, _B)]
F.update({
    'l_c_echo': ([((1.80, 6.32, 1.34), (.05, 6.70, 1.20), 29), ((1.62, 6.34, 1.34), (.05, 6.70, 1.22), 29)], [(-.5, 5.95, 0, 1.58, 60, _D), (.08, 6.70, 0, 1.62, 90, _B)], _z()),  # wie h_gesicht, etwas weiter vorn: rechts faellt warmes Licht aus der offenen Tuer
    'l_c_beine': ([((.92, 5.2, 1.36), (.36, 6.7, 1.20), 33), ((.905, 5.15, 1.26), (.20, 6.55, 1.02), 33), ((.88, 5.08, 1.14), (.02, 6.36, .80), 33), ((.85, 5.0, 1.02), (-.18, 6.18, .60), 33), ((.82, 4.93, .94), (-.36, 6.02, .45), 33)], _C, _z()),  # von seinen Augen hinunter zu DUs Beinen, fast nur Schwenk
    'l_c_geh': ([((.66, 5.12, 1.38), (.0, 6.8, 1.05), 28), ((.60, 5.24, 1.38), (-.02, 6.8, 1.07), 28)], _C, _z()),               # Buergermeister macht Platz, rechts wird die Tuer frei
    'l_c_sitz': ([((2.15, 4.95, 1.32), (1.1, 7.1, 1.0), 30), ((2.0, 5.12, 1.30), (1.1, 7.1, 1.0), 30)], [], _z()),                # Lore setzt sich, Uebergabe der Rolle
    'l_c_tuer': ([((1.28, 5.85, 1.38), (.2, 7.45, 1.14), 32), ((1.18, 6.0, 1.37), (.2, 7.45, 1.16), 32)], [], _z(ohne=True)),      # DU in der Tuer, Hand am Blatt
    'l_c_klick': ([((1.22, 5.05, 1.2), (1.72, 7.1, 1.10), 29), ((1.32, 5.32, 1.2), (1.70, 7.1, 1.10), 29)], [], _z()),                     # Schlussbild: Lore mit Stoppuhr, Haarknoten ganz im Bild
})
# ---------- 14 lore, eigene Fahrten (l_a...) ----------
F.update({
    'l_a10': ([((.37, 8.12, 1.84), (-.16, 5.4, 1.06), 24), ((.33, 7.92, 1.80), (-.16, 5.4, 1.08), 24)], _A, _z()),   # ueber Lores Schulter: dicht hinter der Schwelle, damit Pfeiler und Blatt niemanden verdecken
    'l_a11': ([((.36, 6.52, 1.16), (.0, 7.25, 1.0), 31), ((.32, 6.60, 1.15), (.0, 7.25, 1.0), 31)], [_L], _z()),            # Hand mit der Stoppuhr ganz nah, darueber ihr Gesicht
    'l_a12': ([((-.11, 5.87, 1.33), (.02, 7.4, 1.18), 36), ((-.06, 6.08, 1.32), (.02, 7.4, 1.21), 36)], [_L], _z()),        # wie l_lore2, etwas hoeher: Schluss des Kapitels
    'l_a1': ([((2.42, 7.06, 1.2), (.36, 6.66, 1.0), 32), ((2.2, 7.05, 1.19), (.36, 6.66, 1.02), 32)], [(.02, 7.1, 0, 1.48, -55, '#3f6fb8'), (.66, 6.15, 0, 1.58, 125, _D)], _z()),   # die Rolle zwischen beiden
    'l_a6': ([((3.2, 6.92, 1.36), (.45, 6.72, 1.0), 29), ((2.95, 6.92, 1.35), (.45, 6.72, 1.02), 29)], [(.02, 7.1, 0, 1.48, -55, '#3f6fb8'), (.66, 6.15, 0, 1.58, 125, _D)], _z()),   # beide im Profil
    'l_a7': ([((-1.27, 7.56, 1.45), (-1.6, 5.4, 1.12), 28), ((-1.3, 7.4, 1.44), (-1.6, 5.4, 1.14), 28)], _M, _z()),       # Buergermeister, Becker, Papa nebeneinander
    'l_a8': ([((.44, 7.34, 1.36), (.72, 6.25, 1.2), 27), ((.48, 7.25, 1.35), (.72, 6.25, 1.21), 27)], [_D2], _z()),            # DU sehr nah
    'l_a9': ([((-0.26, 6.82, 1.38), (-1.14, 5.74, 1.22), 27.0), ((-0.307, 6.77, 1.225), (-1.137, 5.73, 0.97), 27.25), ((-0.355, 6.72, 1.07), (-1.135, 5.72, 0.72), 27.5), ((-0.403, 6.67, 0.915), (-1.132, 5.71, 0.47), 27.75), ((-0.45, 6.62, 0.76), (-1.13, 5.7, 0.22), 28.0)], _M, _z()),   # vom Gesicht hinunter zu den Schuhen
    'l_a2': ([((1.95, 7.12, 1.42), (.5, 6.1, 1.16), 30), ((1.8, 7.05, 1.41), (.52, 6.12, 1.18), 30)], [_D2] + _M, _z()),       # DU im Profil, dahinter die drei
    'l_a3': ([((0.72, 6.05, 1.42), (0.62, 7.6, 1.22), 24.0), ((0.797, 6.133, 1.463), (0.887, 7.7, 1.367), 24.67), ((0.873, 6.217, 1.507), (1.153, 7.8, 1.513), 25.33), ((0.95, 6.3, 1.55), (1.42, 7.9, 1.66), 26.0)], [_L], _z()),              # DUs Blick: Lore und der Plan, dann der Plan
    'l_a4': ([((3.32, 6.40, .58), (3.01, 7.5, .31), 30), ((3.27, 6.485, .515), (3.027, 7.5, .288), 30), ((3.22, 6.57, .45), (3.045, 7.5, .266), 30)], [], _z()),                  # platter Reifen ganz nah
    'l_a5': ([((1.02, 6.46, 1.32), (.02, 7.4, 1.07), 26), ((.94, 6.56, 1.3), (.02, 7.4, 1.1), 26)], [_L], _z()),               # Lore von der Seite, dahinter das Blatt
})
# ---- Kapitel 15 (l_b_...): eigene Fahrten
_PZ, _JU = (2.0, 5.0, 0, 1.78, 115, _B), (1.25, 5.65, 0, 1.3, 110, _G)
F.update({
    'l_b_erde': ([((1.9, 7.32, .92), (-2.6, 3.9, 2.32), 24), ((1.72, 7.2, .92), (-2.6, 3.9, 2.42), 24)], [(.5, 6.0, 0, 1.58, 60, _D)] + _M, _z()),            # DU klein unten links, darueber Daecher und Himmel fuer die Kreide-Erde
    'l_b_hut': ([((.45, 6.75, 1.0), (-1.12, 5.75, .74), 29), ((.6, 6.9, 1.28), (-1.12, 5.75, 1.18), 27), ((.72, 7.0, 1.45), (-1.12, 5.75, 1.32), 27)], _M, _z()),   # Faeuste, dann mit den Armen hoch bis zum Hut
    'l_b_bm': ([((.15, 6.98, 1.52), (-1.13, 5.75, 1.02), 30), ((.04, 6.86, 1.50), (-1.13, 5.75, 1.05), 30)], _M, _z()),                                       # Buergermeister mit Hut vor dem Bauch
    'l_b_blick': ([((.42, 4.5, 1.42), (.56, 6.3, 1.2), 31), ((.26, 4.62, 1.41), (.56, 6.3, 1.21), 31)], [_L, _D2, _JU], _z()),                                # DU aus der Menge gesehen, hinten Lore in der Tuer
    'l_b_weit': ([((.0, 2.95, 1.66), (.22, 6.6, 1.18), 27), ((.1, 3.3, 1.62), (.24, 6.6, 1.2), 27)], _A, _z()),                                               # DU und Lore vor der Tuer, vorn Ruecken der Stadt
    'l_b_stadt': ([((.5, 6.85, 3.3), (-4.7, -1.0, .7), 23), ((.3, 6.6, 3.05), (-4.7, -1.0, .8), 23)], _M, _z()),                                              # Totale ueber die ganze Stadt
    'l_b_papa': ([((-2.12, 6.95, 1.28), (-2.3, 5.0, 1.42), 25), ((-2.15, 6.8, 1.28), (-2.3, 5.0, 1.44), 25)], _M, _z()),
    'l_b_becker': ([((-1.98, 7.12, 1.34), (-1.80, 5.35, 1.36), 28), ((-1.95, 6.95, 1.34), (-1.79, 5.35, 1.37), 28)], _M, _z()),                               # Frau Becker, Hand oben
    'l_b_jule': ([((1.02, 7.08, 1.12), (1.27, 5.65, 1.2), 26), ((1.06, 6.95, 1.12), (1.27, 5.65, 1.21), 26)], [_JU, _PZ], _z()),
    'l_b_polizist': ([((1.55, 7.42, 1.2), (1.72, 5.0, 1.0), 20), ((1.57, 7.3, 1.2), (1.73, 5.0, 1.0), 20)], [_JU, _PZ], _z()),
    'l_b_haende': ([((-.08, 5.09, 1.80), (-11.95, .42, 2.9), 27), ((-.2, 5.04, 1.52), (-11.95, .42, 3.1), 27), ((-.3, 5.0, 1.2), (-11.95, .42, 3.3), 27)], [], _z()),   # DUs Blick: Rathaus und Schild ueber den Koepfen, sinkt zwischen die Haende
})
