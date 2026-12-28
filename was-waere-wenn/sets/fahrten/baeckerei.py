import os
"""Kamerafahrten in und vor der Baeckerei (Version 2). a: Raum x -3.7..3.7, y -2.5..2.5, Theke x .1..3.68, y .2..1.04 (Platte z 1.04), Tuer links (y .7). b: Gehweg y -1.4..2, Fassade y 2.2."""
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
    fahrt('baeckerei', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': int(os.environ.get('FAHRT_FLICKEN', 2)) if _FIN else 0, 'samples': 4 if _FIN else None, **k})


if ANSICHT == 'a':
    _hz = mat('#c47d42', .7, wood=True)
    gegenwand(-2.52, W, H, mat('#9fcfe8', noise=.04, noise_scale=1.5), sockel=_hz, sockelh=.95, leiste='#fff3df', tuer=None, bilder=[(-2.5, 1.45, .7, .55, '#ffd98a'), (-1.45, 1.55, .5, .62, '#ffb38a'), (.4, 1.5, .8, .6, '#a9e0b0'), (2.2, 1.5, .6, .6, '#ffd98a')])
    with cap() as _c:                                              # Bank, Pflanze, Brotkoerbe an der vierten Wand
        box(-1.9, -2.25, .4, 1.7, .4, .06, wd2, .02)
        for _x in (-2.6, -1.2):
            box(_x, -2.25, 0, .07, .34, .4, wd, .012)
        placed(korb_mit(broetchen, 9), -2.35, -2.25, 0, z=.46, s=1.1)
        group(lambda: plant(0, 0, 1.25, '#e07a3f'), -3.3, -2.15)
        group(lambda: plant(0, 0, .8, '#fff3df'), 3.3, -2.15)
    for _o in _c.o:
        _o.visible_shadow = _o.visible_diffuse = False
    L('cb1', ((-2.75, -2.1, 1.5), (.45, .75, 1.02), 27), ((-1.55, -2.3, 1.42), (.5, .75, 1.02), 27))      # Kunden vor der Theke, schraeg von links
    L('cb2', ((2.6, 1.5, 1.74), (-1.4, .05, .95), 26), ((2.4, 1.45, 1.68), (-1.4, .05, .95), 26))          # ueber die Schulter der Verkaeuferin zur Tuer
    L('cb3', ((1.35, -2.25, 1.2), (-.1, .4, 1.0), 28), ((.6, -2.3, 1.15), (.0, .4, 1.0), 28), ((-.3, -2.25, 1.12), (.15, .4, 1.0), 28))   # durch die stehende Welt
    L('cb4', ((.28, -1.95, 1.34), (.27, -.2, 1.06), 33))                                                   # Beutel nah (steht)
if ANSICHT == 'b':
    L('cb5', ((-1.7, -2.6, 1.3), (1.15, 1.5, 1.12), 28), ((-.6, -2.9, 1.35), (.75, 1.5, 1.12), 28), ((.5, -2.95, 1.4), (.35, 1.5, 1.12), 28))  # vor dem Laden
    L('cb6', ((1.9, -1.75, 1.45), (.05, .9, 1.22), 30))                                                   # Wache/Zeuge (steht)
# ---------- Folge 4: das Extrabrett mit vierzehn Kuchen links neben der Theke ----------
if ANSICHT == 'a' and sys.argv[sys.argv.index('--fahrt') + 1][:2] == 'sc':
    with cap() as _c:
        for _z in (.78, 1.14):
            box(-1.0, 1.75, _z, 2.5, .4, .045, mat('#d99a52', .6, wood=True), .012)
        for _s in (-1, 1):
            box(-1.0 + _s * 1.2, 1.75, 0, .06, .36, 1.5, mat('#c47d42', .7, wood=True), .012)
        for _i in range(14):
            kuchen3d(-2.05 + (_i % 7) * .35, 1.72, .826 if _i < 7 else 1.186, _i * 5 + _i // 6)
    L('sc1', ((.9, -2.2, 1.45), (-.85, 1.3, 1.05), 28), ((.4, -2.3, 1.42), (-.8, 1.3, 1.05), 28), **({'samples': 5} if _FIN else {}))       # Brett mit Kuchen, DU davor
    L('sc2', ((-2.6, -1.7, 1.45), (.55, .75, 1.1), 28), ((-2.1, -1.95, 1.42), (.6, .75, 1.1), 28), **({'samples': 5} if _FIN else {}))      # Theke mit Verkaeuferin
    L('sc3', ((-.35, -.35, 1.3), (1.55, 1.35, 1.2), 32), ((-.2, -.45, 1.3), (1.55, 1.35, 1.2), 32), **({'samples': 5} if _FIN else {}))      # Verkaeuferin nah
    L('sc4', ((1.1, -.9, 1.45), (-.75, .5, 1.2), 32), ((.9, -1.0, 1.43), (-.75, .5, 1.2), 32), **({'samples': 5} if _FIN else {}))           # DU nah
# ---------- Folge 15, Kapitel 02 (Teil D): Pilot backt, steht hinter der Theke (1.75, 1.5) ----------
if ANSICHT == 'a':
    L('d_teig', ((.85, -1.6, 1.62), (1.7, 1.5, 1.62), 26), ((1.2, -1.3, 1.6), (1.72, 1.5, 1.64), 26))   # Pilot auf Tritt z .26
# ---------- Folge 16, Kapitel 08 (Teil G): Papa sucht den Abholzettel ----------
if ANSICHT == 'a':
    L('g_papa', ((-1.7, -2.2, 1.5), (-.45, .3, 1.15), 27), ((-1.35, -2.15, 1.46), (-.42, .3, 1.18), 27))
