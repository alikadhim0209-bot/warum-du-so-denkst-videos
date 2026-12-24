import os
"""Kamerafahrten am Haus im Schnee (Version 2). a: Vorderseite (Front y -2.7, Traufe y -3.2 z 3.79, Leiter -1.2/-3.5), b: Garten, c: Opas Fenster."""
_FIN = '--final' in sys.argv


class cap:
    def __enter__(self):
        self.a, self.o = set(bpy.data.objects), []
        return self

    def __exit__(self, *e):
        self.o = [o for o in bpy.data.objects if o not in self.a]


def group(fn, x, y, z=0, rot=0, s=1.0):
    with cap() as c:
        fn()
    e = bpy.data.objects.new('e', None)
    e.location, e.rotation_euler, e.scale = (x, y, z), (0, 0, math.radians(rot)), (s, s, s)
    bpy.context.scene.collection.objects.link(e)
    for o in c.o:
        if o.parent is None:
            o.parent = e
    return c.o


def L(id, *P, **k):
    fahrt('hauswinter', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': int(os.environ.get('FAHRT_FLICKEN', 2)) if _FIN else 0, 'samples': 4 if _FIN else None, **k})


bpy.context.scene.view_settings.exposure = .42
if ANSICHT == 'a':
    L('cw1', ((1.9, -8.6, 1.15), (-.55, -3.4, 1.75), 28), ((1.0, -7.4, 1.9), (-.8, -3.4, 2.3), 28), ((.15, -6.3, 2.75), (-1.15, -3.4, 2.75), 28))      # an der Leiter hoch
    L('cw2', ((-.5, -7.6, 1.35), (1.9, -3.9, .95), 28), ((-.8, -7.5, 1.3), (-.1, -4.0, .85), 28), ((-1.15, -7.3, 1.2), (-2.3, -4.3, .8), 28))          # Ecke -> Leiter -> Schubkarre
    L('cw3', ((-1.25, -6.95, 1.25), (-2.2, -4.4, 1.13), 33))                                                 # Papa in der Schubkarre nah (steht)
    L('cw4', ((-.3, -7.0, 1.25), (.95, -4.4, 1.38), 34))                                                  # Mama nah (steht)
if ANSICHT == 'b':
    L('cg1', ((2.2, -3.5, 1.45), (-.75, .5, .98), 28), ((1.0, -3.6, 1.35), (-.5, .5, 1.0), 28), ((-.3, -3.2, 1.22), (-.05, .5, 1.02), 28))
    L('cg2', ((.35, -1.75, .34), (-.13, -.2, .17), 35))                                                   # zwei Fuesse (steht)
    L('cg3', ((-1.15, -2.45, 1.3), (.25, .2, 1.17), 30))                                                    # Danke, Guenther (steht)
if ANSICHT == 'c':
    with cap() as _c:                                                                                     # rechte Wand innen und draussen vor dem Fenster
        group(lambda: picture(0, 0, 1.55, .62, .5, '#8fd0ff', '#ffe28a'), 2.54, .95, 0, -90)
        group(lambda: picture(0, 0, 1.7, .4, .5, '#a9e0b0', '#fff3d6', frame='#fff3dc'), 2.54, 1.75, 0, -90)
        box(2.35, 1.2, 0, .4, 1.3, .85, mat('#9c6236', wood=True), .02)
        for _i, _q in enumerate(('#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c')):
            cyl(2.35, .75 + _i * .28, .85, .06, .16, mat(_q, .4), r2=.075, bevel=.006)
    L('cf1', ((1.35, -3.5, 1.5), (.0, .5, 1.66), 32), ((.75, -2.55, 1.6), (-.02, .5, 1.66), 32), ((.35, -1.75, 1.68), (-.05, .5, 1.68), 32))
    L('cf2', ((-1.62, .5, 1.7), (.4, .56, 1.5), 30), ((-1.38, .48, 1.68), (.4, .56, 1.5), 30))          # innen, Opa im Profil am Fenster

# ---------- Folge 4 (ep04-strasse) ----------
def Q4(id, *S, **k):
    fahrt('hauswinter', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})
_W4 = sys.argv[sys.argv.index('--fahrt') + 1]
if ANSICHT == 'b':
    Q4('sw1', ((-3.2, -3.4, 1.7), (.4, .5, .75), 27), ((-2.4, -3.6, 1.65), (.4, .5, .75), 27))            # Garten schraeg
    Q4('sw2', ((2.6, -2.6, 1.0), (-1.6, .3, .7), 28), ((2.0, -2.7, 1.0), (-1.6, .3, .7), 28))              # flach den Weg entlang
