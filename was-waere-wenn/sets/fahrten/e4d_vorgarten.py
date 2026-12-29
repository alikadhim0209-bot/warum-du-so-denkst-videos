"""Kamerafahrten vor Petersens Haus (Version 2). a = Abend, b = Nacht mit Stuhl, c = Nacht mit Lampe, d = Nacht ohne Stuhl (dazu freigestellter Stuhl als stuhl.png), e/f = Epilog, Stuhl auf dem Podest."""
_FIN = '--final' in sys.argv
_want = sys.argv[sys.argv.index('--fahrt') + 1].split(',')


def V(id, *S, **k):
    fahrt('e4d_vorgarten', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 5 if _FIN else 0, **k})


def stuhlbild(id, pos, ziel, linse):
    """Nur der umgekippte Stuhl samt Schatten (durchsichtig, 1920x1080) zur stehenden Fahrt <id>: build/fahrten/e4d_vorgarten_<id>/stuhl.png"""
    if id not in _want and 'alle' not in _want:
        return
    s = bpy.context.scene; r = s.render; c = camera(pos, ziel, linse)
    rest = [o for o in s.objects if o not in STUHLTEILE and o.type in ('MESH', 'CURVE', 'FONT')]
    weg = [o for o in rest if not o.hide_render and o.data.materials and o.data.materials[0] and o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value > .05]
    for o in STUHLTEILE:
        o.hide_render = False
    for o in rest:
        o.is_shadow_catcher = True
    for o in weg:
        o.hide_render = True
    r.resolution_x, r.resolution_y, r.film_transparent = 1920, 1080, True
    r.image_settings.file_format, r.image_settings.color_mode = 'PNG', 'RGBA'
    s.cycles.samples = 32 if _FIN else 6
    with open(os.path.join(ROOT, 'build', 'render.lock'), 'w') as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        r.filepath = os.path.join(FAHRTEN, 'e4d_vorgarten_' + id, 'stuhl.png'); bpy.ops.render.render(write_still=True)
    r.film_transparent = False
    r.image_settings.color_mode = 'RGB'
    for o in rest:
        o.is_shadow_catcher = False
    for o in weg:
        o.hide_render = False
    for o in STUHLTEILE:
        o.hide_render = True
    bpy.data.objects.remove(c)
    from PIL import Image                                  # Schatten: statt reinem Schwarz ein Nachtblau, etwas zarter
    import numpy as np
    A = np.array(Image.open(r.filepath).convert('RGBA')).astype('f4')
    nur = (A[..., :3].max(-1) < 10) & (A[..., 3] < 250)
    A[nur, :3] = (16, 20, 56); A[nur, 3] *= .74
    Image.fromarray(A.astype('u1'), 'RGBA').save(r.filepath)


K_ = ANKER['klinke']
if ANSICHT == 'a':
    V('e4d_a1', ((-.75, -4.5, 1.5), (0, 3.5, 1.8), 27), ((-.25, -3.4, 1.5), (0, 3.5, 1.8), 27))                  # Totale vom Tor aufs Haus
    V('e4d_a2', ((-3.1, .35, 1.5), (.1, 2.75, 1.45), 28), ((-2.55, .1, 1.48), (.1, 2.75, 1.45), 28))              # Treppe seitlich, Halbprofil
    V('e4d_a3', ((.75, 1.0, 1.25), (-.05, 3.6, 2.42), 30), ((.5, 1.25, 1.3), (-.05, 3.6, 2.45), 30))                   # Untersicht zur Lampe
    V('e4d_a4', ((.02, 1.2, 1.85), (.05, 8.3, 1.28), 42), ((-.02, 2.3, 1.8), (.05, 8.3, 1.28), 42))               # Durchblick bis in die Kueche
    V('e4d_a5', ((.55, 3.1, 1.72), (K_[0], K_[1], K_[2] - .06), 60), ((.42, 3.35, 1.7), (K_[0], K_[1], K_[2] - .06), 60))   # nah auf die Klinke
    V('e4d_a6', ((.6, 3.4, 2.0), (0, .7, 1.28), 30), ((.42, 3.15, 1.95), (0, .7, 1.28), 30))                      # Gegenschuss vom Podest auf DU
    V('e4d_a7', ((.02, 5.5, 1.8), (.04, 8.2, 1.2), 36), ((.04, 6.15, 1.72), (.04, 8.2, 1.2), 36))                # Kueche: Stuhl und Tasse
    V('e4d_a8', ((-2.15, .8, 1.65), (.2, 2.6, 1.6), 28), ((-1.85, .9, 1.65), (.2, 2.6, 1.6), 28))              # Zweier halbnah an der Treppe
    V('e4d_a9', ((.3, 2.75, 1.72), (0, .8, 1.36), 40))                                                            # DU nah (steht)
if ANSICHT == 'b':
    V('e4d_b1', ((1.0, -3.3, 1.75), (0, 2.4, 1.2), 26), ((.65, -2.5, 1.65), (0, 2.4, 1.15), 26))                  # Totale vom Tor
    V('e4d_b2', ((0, -3.0, 1.45), (0, 2.6, 1.1), 27), ((0, -1.7, 1.42), (-.1, 2.3, .85), 27), ((-.05, -.55, 1.38), (-.35, 1.9, .5), 27))   # Gang vom Tor zur Treppe
    V('e4d_b3', ((1.62, .3, .78), (.36, 1.78, .84), 28), ((1.42, .44, .78), (.36, 1.78, .84), 28))              # tief auf Petersens Gesicht
    V('e4d_b4', ((1.32, 2.0, 1.0), (-.1, .7, .98), 27), ((1.18, 1.9, 1.0), (-.1, .7, .98), 27))                # Gegenschuss auf DU, kniend
    V('e4d_b5', ((2.3, -1.35, 2.75), (0, 1.3, .55), 28), ((1.95, -1.15, 2.7), (0, 1.3, .55), 28))              # Hoch-Totale beider
    V('e4d_b6', ((-.15, -.4, .64), (-.8, 1.0, .19), 33), ((-.28, -.22, .58), (-.8, 1.0, .19), 33))             # Stuhl und Birne
    V('e4d_b7', ((.02, 2.85, 1.66), (.33, 3.98, 1.54), 50))                                                       # Klinke extrem nah (steht)
    V('e4d_b8', ((.7, 3.3, 2.15), (0, -6, 1.3), 26), ((.2, 2.9, 2.1), (0, -6, 1.3), 26))                          # vom Podest ueber Vorgarten und Strasse
    V('e4d_b9', ((3.0, .2, .95), (.12, 1.28, .78), 29), ((2.65, .35, .95), (.12, 1.28, .78), 29))              # Zweier tief von der Seite
    V('e4d_b10', ((1.25, .78, .9), (.42, 1.76, .88), 30))                                                       # Petersen nah (steht)
if ANSICHT == 'c':
    V('e4d_c1', ((-1.55, -.35, 1.65), (.12, 3.4, 1.98), 29), ((-1.25, -.1, 1.7), (.12, 3.4, 1.98), 29))         # Zweier halbnah unter der Lampe
    V('e4d_c2', ((.8, -4.3, 1.5), (0, 3.5, 1.8), 27), ((.25, -3.3, 1.5), (0, 3.5, 1.8), 27))                      # Totale vom Tor
    V('e4d_c3', ((-3.1, .35, 1.5), (.1, 2.75, 1.45), 28), ((-2.55, .1, 1.48), (.1, 2.75, 1.45), 28))              # Treppe im Lampenschein
if ANSICHT in 'ef':                                                                                       # Birne wechseln: e = Lampe aus, f = Lampe an, sonst gleich
    V('e4d_%s1' % ANSICHT, ((-1.55, -.35, 1.65), (.12, 3.4, 1.98), 29), ((-1.25, -.1, 1.7), (.12, 3.4, 1.98), 29))
if ANSICHT == 'd':
    _D1 = ((-.42, -.85, .62), (-.42, 1.3, .3), 31)
    V('e4d_d1', _D1); stuhlbild('e4d_d1', *_D1)                                                                       # Fuss schiebt den Stuhl (steht; Stuhl als 2D-Bild)
# ---- Folge 19, Teil A (02 Z5): Nacht am Gartenzaun, Einbrecher kommt von der Haustuer zum Tor ----
if ANSICHT in 'bd':
    V('e19dieb', ((3.6, -4.9, 1.55), (.5, .6, .95), 27), ((2.9, -4.7, 1.5), (.7, .3, .95), 27))
