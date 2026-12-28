"""Folge 14, Teil C (Kap. 09 Ende, 10): der Bus steht vor eurem Haus. Welt von e14_haus (bleibt unveraendert), dazu der Bus aus e14_busbau.
Ansichten: o = Montag 6:00, Tuer zu;  oo = dasselbe, Tuer offen (10, Trittabsatz);  os = nur die Strasse ohne Bus (Bus faehrt vor, kommt als Bild).
Bus-Nullpunkt B = (4.9, 3.0, .08): Front x -.6, Vordertuer x -.22...88 genau vor dem Gartentor, Tuerseite y 4.25 (Zaun y 5.0). Innenboden z .44.
Papa sitzt bei (.57, 2.38), DU steht bei (.65, 3.58), Becker (2.8, 3.55). Das Brot (Engine) steht bei (2.2, 6.3), neig 24, Spalt zum Bus eine Handbreit.
           pa, pi = nur der Bus, freigestellt, als Vordergrund fuer die fahrende Kamera (build/plates/e14_halt_pa.png Flanke, _pi.png innen nach vorn), Kameras in VOR.
Fahrten: sets/fahrten/e14_halt.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
VOR = {'pa': ((5.7, 4.62, 1.7), (0, 4.5, 1.95), 27), 'pi': ((2.55, 3.02, 1.94), (-.5, 3.06, 1.82), 26)}
V = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'o'
if '--view' in sys.argv:
    sys.argv[sys.argv.index('--view') + 1] = 'o'
import e8_g2hilfe as g8
exec(compile(g8.quelle('e14_haus', bis='camera((-1.2, -4.6, 1.7)'), 'e14_haus.py', 'exec'), globals())
if '--view' in sys.argv:
    sys.argv[sys.argv.index('--view') + 1] = V
import e14_busbau as bb
if V in VOR:
    for o in bpy.data.objects:
        if o.type != 'LIGHT':
            o.visible_camera = False
B = (4.9, 3.0, .08)
if V != 'os':
    bb.bus(B[0], B[1], 0, B[2], tuer=1 if V == 'oo' else 0)
    for x in (-4.2, -2.0, .6, 3.0):
        area(B[0] + x, B[1], B[2] + bb.DECKE_Z - .04, 1.1, 11, '#ffe6bd', rot=(0, 0, 0))
    bb.flaechenlicht(B[0] - 3.5, B[1] - 2.6, 2.3, 6, 1.4, 46, '#dfe6ff', (B[0] - 3.5, B[1], 1.4))
ANK = {'du': (.65, 3.58, .44), 'papa': (.57, 2.38, .6), 'tuer': (0, 9.5, .15), 'matte': (0, 9.05, .17), 'brot': (2.2, 6.3, -.03)}
if V in VOR:
    if V == 'pi':
        for o in bb.gruppen('stangen'):
            o.visible_camera = False
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.data.materials and o.data.materials[0] == bb._scheibe():
            o.visible_camera = False
    camera(*VOR[V]); sc = bpy.context.scene; f_ = '--final' in sys.argv; sc.render.resolution_x, sc.render.resolution_y = (1920, 1080) if f_ else (960, 540); sc.cycles.samples = 24 if f_ else 8; sc.render.film_transparent = True; sc.view_settings.exposure = EX
    sc.render.image_settings.file_format, sc.render.image_settings.color_mode = 'PNG', 'RGBA'; sc.render.filepath = os.path.join(bl.OUT, 'e14_halt_%s.png' % V); bpy.ops.render.render(write_still=True); sys.exit(0)
camera((3.6, -2.9, 1.8), (.9, 5, 1.6), 26)
render('e14_halt', V, ANK, exposure=EX)
