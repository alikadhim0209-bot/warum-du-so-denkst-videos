"""Kamerafahrten im Zoo (Version 2). Welt: Weg y -4.6..0.1, Gelaender y = .36 (Hoehe .6), Teich Mitte (0, 6.9), Wasserspiegel z = WZ (-.3).
Ansicht a = Blick ueber den Teich (+y), c = Gegenrichtung zum Kiosk (-y), d = am Weg entlang zum Tor (-x). Die Sonne steht je Ansicht hinter der Kamera.
Kapitel "zoo": DU (-.6, -.28), Eismann (1.2, -.45), Guenther (2.9, 10.2). Namen mit Kapitel-Vorsatz, hier nur ergaenzen."""

from mathutils import Vector


def L(id, *P, **k):
    fahrt('zoo', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 4 if '--final' in sys.argv else 0, **k})


class _merk:
    def __enter__(self):
        self.a = set(bpy.data.objects)
        return self

    def __exit__(self, *e):
        self.o = [o for o in bpy.data.objects if o not in self.a]


_will = sys.argv[sys.argv.index('--fahrt') + 1]


def _nur(id, bau, *P, **k):
    """Fahrt mit eigenen Zusatzdingen, die danach wieder verschwinden."""
    if _will != 'alle' and id not in _will.split(','):
        return
    with _merk() as c:
        bau()
    L(id, *P, **k)
    for o in c.o:
        bpy.data.objects.remove(o)


if ANSICHT == 'a':
    def _kuebel():                                        # Pflanzkuebel auf dem Weg, dicht an der Kamera
        cyl(-3.5, -2.45, 0, .27, .55, mat('#e07a3f', .8, noise=.12), r2=.34, bevel=.02)
        cyl(-3.5, -2.45, .47, .37, .1, mat('#f0935a', .8), bevel=.02)
        cyl(-3.5, -2.45, .5, .31, .06, mat('#6b4326', 1), bevel=.01)
        banana(-3.5, -2.45, .95, 9, z=.52)
    # lange Fahrt am Kuebel vorbei: DU am Gelaender, dahinter der Teich
    _nur('zoo1', _kuebel, ((-4.1, -3.55, 1.2), (.1, 1.6, .85), 29), ((-2.9, -3.7, 1.32), (.25, 1.6, .85), 29), ((-1.7, -3.6, 1.42), (.4, 1.6, .85), 29))
    L('zoo2', ((-2.7, -4.7, 3.6), (.75, 6.0, -.1), 26), ((-1.4, -4.5, 3.35), (.75, 6.0, -.1), 26))             # Totale von oben
    L('zoo4', ((2.2, 8.35, .98), (2.98, 10.2, 1.0), 45), ((1.95, 7.75, .72), (2.95, 10.2, .52), 45), ((1.8, 7.4, .3), (2.92, 10.2, .06), 45))   # Guenther: Kopf -> Fuesse
    L('zoo7', ((-2.2, 4.9, .3), (-.3, 6.0, .3), 32), ((-1.5, 4.25, .4), (-.3, 6.0, .3), 32), ((-.4, 4.0, .5), (-.3, 6.0, .3), 32), ((.7, 4.25, .6), (-.3, 6.0, .3), 32))   # halb um den Fisch herum
    L('zoo9', ((-2.3, 3.1, .05), (-.4, 8.2, .3), 28), ((-1.0, 4.1, .22), (.5, 9.0, .4), 28), ((.45, 5.3, .5), (1.9, 9.9, .62), 29), ((1.15, 6.75, .8), (2.75, 10.2, .85), 30), ((1.6, 8.1, .95), (2.9, 10.2, .92), 31))   # Flug durch die Flamingos
    L('zoo13', ((-.7, -3.9, 1.6), (1.4, 10.2, .5), 52), ((-.62, -3.1, 1.52), (1.45, 10.2, .5), 52))       # Tele ueber die Schulter zu Guenther

if ANSICHT == 'c':
    L('zoo5', ((1.7, 5.0, 1.0), (-.1, -.4, .8), 35), ((1.0, 3.5, 1.05), (-.2, -.4, .88), 35), ((.25, 1.9, 1.08), (-.5, -.35, .98), 35))      # vom Wasser auf DU zu
    L('zoo8', ((2.2, 2.2, 1.12), (.6, -.35, 1.0), 31), ((1.35, 2.35, 1.15), (.5, -.35, 1.0), 31), ((.45, 2.2, 1.18), (.45, -.35, 1.0), 31))   # um die Eiswaffel herum
    _weg = [o for o in bpy.data.objects if o.type == 'MESH' and not o.hide_render and max(o.dimensions) < 2.2 and (o.matrix_world @ (sum((Vector(q) for q in o.bound_box), Vector()) / 8) - Vector((4.6, 12.0, .6))).length < 1.6]
    for o in _weg:
        o.hide_render = True                               # Rohrkolben direkt vor der Linse
    L('zoo10', ((4.95, 12.5, 1.35), (1.75, 5.6, -.2), 28), ((4.65, 12.65, 1.38), (1.7, 5.6, -.2), 28))
    for o in _weg:
        o.hide_render = False
    #             # ueber Guenthers Schulter
    def _tafel():                                          # Ermittlungstafel mitten auf dem Weg
        X, Y = .5, -2.5
        rh, kork = mat('#8a5530', .6, wood=True), mat('#d9a86c', 1, noise=.45, noise_scale=26, bump=.25)
        box(X, Y - .03, .56, 2.36, .05, 1.42, rh, .02); box(X, Y, .63, 2.2, .04, 1.28, kork, .01)
        for s in (-1, 1):
            cyl(X + s * 1.08, Y - .05, .09, .035, 1.95, mat('#6b4326', .7), seg=14, bevel=.01)
            box(X + s * 1.08, Y - .05, .08, .07, .7, .07, mat('#6b4326', .7), .015)
            for q in (-1, 1):
                cyl(X + s * 1.08 - .02, Y - .05 + q * .3, .045, .045, .04, '#2b2a4a', seg=18, rot=(0, 90, 0), bevel=.008)
        for s in (-1, 1):
            ball(X + s * 1.08, Y - .05, 2.07, .05, '#ffd23e', sub=3)
    _nur('zoo14', _tafel, ((1.2, -.35, 1.33), (.98, -2.5, 1.27), 32), ((.15, -.3, 1.3), (-.08, -2.5, 1.2), 32), ((.4, .9, 1.36), (-.02, -2.5, 1.1), 30))

if ANSICHT == 'd':
    L('zoo6', ((3.3, -3.0, 1.36), (-.3, -.1, .84), 32), ((2.5, -3.1, 1.26), (-.3, -.1, .84), 32))          # den Weg entlang, Eismann vorn
    L('zoo12', ((1.05, -1.25, .17), (-.62, -.3, .17), 35), ((.8, -1.35, .17), (-.6, -.3, .16), 35))              # Schuhe
