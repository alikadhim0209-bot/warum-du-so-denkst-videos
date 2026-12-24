"""Kamerafahrten Bushaltestelle (Folge 4, Teil C, Kapitel klassenfahrt).
Umbau: Mauer fuer die hintere Kinderreihe, Schild H in die Mitte, Gepaeck, Schlafsackrollen als Sitze am Bordstein.
Aufstellung (muss zu shots3d/09_klassenfahrt.js passen): Kinder x -8.7 bis -3.2, Jule -2.15, DU -1.2, Frau Zoellner -.1, Erwachsene .95 bis 7.7."""
bpy.context.view_layer.update()


def _teile(x0, x1, y0, y1, z0=-1, z1=9):
    r = []
    for o in list(bpy.context.scene.objects):
        if o.type not in ('MESH', 'FONT', 'CURVE'):
            continue
        B = [o.matrix_world @ Vector(b) for b in o.bound_box]
        if all(x0 <= b.x <= x1 and y0 <= b.y <= y1 and z0 <= b.z <= z1 for b in B):
            r.append(o)
    return r


if ANSICHT == 'a':
    for o in _teile(-4.35, -2.3, 2.3, 3.2, -.1, 1.6):       # Fahrrad (steht jetzt hinter den Kindern im Weg)
        bpy.data.objects.remove(o)
    for o in _teile(1.95 + 3.5 / 3 - .45, 1.95 + 3.5 / 3 + .45, 1.9, 2.4, 1.75, 2.1):   # Plakattext aus Folge 1
        if o.type != 'MESH' or max(o.dimensions) < .8:
            bpy.data.objects.remove(o)
    text('FREIBAD', 1.95 + 3.5 / 3, 2.095, 1.84, .16, '#ffffff', extrude=.004)
    for o in _teile(-2.2, -1.3, -.05, .4, -.05, 3.2):       # Haltestellenschild zwischen die beiden Gruppen
        o.location.x += 1.38
        o.location.y += .75
    # Mauer: hintere Kinderreihe steht darauf (Oberkante .42)
    for i in range(7):
        box(-8.6 + i * .95, 1.62, 0, .94, .62, .36, mat(['#d8b48c', '#cfa67c', '#dfc09a'][i % 3], .9, noise=.2, noise_scale=4), .03)
    box(-5.75, 1.62, .36, 6.8, .72, .06, mat('#f0dcb8', .85, noise=.08), .02)

    def rolle(x, y, z, c, w=.62, r=.125, rot=0):
        cyl(x, y, z + r - w / 2, r, w, mat(c, .9, noise=.12), rot=(0, 90, rot), bevel=.03)
        for q in (-.28, .28):
            a = math.radians(rot)
            cyl(x + q * w * math.cos(a), y + q * w * math.sin(a), z + r - .02, r + .008, .04, '#2f3550', rot=(0, 90, rot))

    def koffer(x, y, c, w=.42, h=.55, d=.22, rot=0):
        box(x, y, .06, w, d, h, mat(c, .6), .05, rot)
        for zz in (.2, h - .08):
            box(x, y, zz, w + .012, d + .012, .035, mat(shade_(c), .6), .01, rot)
        box(x, y, .06 + h + .05, .18, .035, .03, '#2f3550', .01, rot)
        for q in (-.07, .07):
            box(x + q, y, .06 + h - .01, .025, .03, .08, '#2f3550', .005, rot)

    def shade_(c):
        v = [int(c[i:i + 2], 16) for i in (1, 3, 5)]
        return '#%02x%02x%02x' % tuple(int(q * .72) for q in v)
    for i, c in enumerate(('#3f8f5a', '#e8553c', '#4a6fc0', '#e0a030', '#8a5fd0', '#2f9f98')):
        rolle(1.51 + 1.12 * i, -.93, .02, c, w=.8)
    for x, y, c, w, h in ((1.5, 1.25, '#b5533a', .5, .42), (5.0, 1.35, '#3f7fd1', .4, .6), (6.35, 1.2, '#7a5a3a', .55, .4), (8.5, .7, '#d0486a', .42, .6)):
        koffer(x, y, c, w, h)
    rolle(8.55, .2, 0, '#e8a23a', rot=20)
    rolle(6.35, 1.2, .5, '#6fb04a')
    for x, y, c, w, h in ((-9.5, .3, '#5cc08a', .38, .5), (-9.45, -.35, '#ff8a5a', .36, .45), (-2.75, .95, '#4db4ff', .36, .5)):
        koffer(x, y, c, w, h)

    def F(id, *P, **k):
        fahrt('e4c_bushalt', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 4 if '--final' in sys.argv else 0, **k})
    F('du', ((-2.3, -5.1, 1.0), (-1.75, -.2, 1.05), 30), ((-2.45, -3.9, 1.05), (-1.7, -.3, 1.0), 31), ((-2.3, -3.05, 1.12), (-1.62, -.4, .97), 32))   # Ankunft -> DU und Jule nah
    F('kind', ((-5.35, -8.5, 3.75), (-4.85, .1, .8), 32), ((-4.45, -8.5, 3.65), (-4.85, .1, .8), 32))            # 22 Kinder (Jule und DU rechts)
    F('erw', ((1.0, -5.3, 2.25), (1.7, .1, 1.08), 30), ((3.4, -5.3, 2.25), (3.9, .1, 1.08), 30), ((5.8, -5.3, 2.25), (6.1, .1, 1.08), 30))   # an den Sonnenbrillen entlang
    F('tot', ((4.15, -8.4, 3.6), (4.32, -.1, .96), 34), ((4.35, -5.6, 2.3), (4.6, -.6, 1.0), 33), ((4.55, -3.9, 1.5), (4.87, -1.1, 1.0), 32))    # alle dreizehn -> die eine
    F('kal', ((.15, -4.3, 1.55), (.45, .5, 1.28), 36), ((.3, -4.0, 1.52), (.5, .5, 1.28), 36))                     # ueber DUs Schulter
    F('nein', ((.2, -2.5, 1.32), (.42, .5, 1.27), 31), ((.3, -2.35, 1.32), (.47, .5, 1.28), 31))                    # Zeitung zwischen DU und Kalle
    F('zoe', ((-3.0, -3.9, 1.6), (-.68, -.4, 1.2), 35), ((-2.75, -3.8, 1.57), (-.63, -.4, 1.2), 35))                # sie zaehlt
    F('zoen', ((-.25, -3.3, 1.38), (.08, -.4, 1.2), 34), ((-.1, -3.05, 1.36), (.12, -.4, 1.21), 34))                # Frau Zoellner nah, Kalle dahinter
    F('post', ((4.35, -3.75, 1.1), (4.87, -1.1, .84), 35), ((4.5, -3.55, 1.08), (4.87, -1.1, .84), 35))              # Papa
