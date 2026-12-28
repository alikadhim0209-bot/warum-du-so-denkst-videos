"""Folge 16, Baumodul fuer e16_haus: s und sf, der Schnitt durch das ganze Haus. Kamera schaut nach -x, rechts im Bild = +y. Alles mit x > SX ist weggeschnitten.
Eine Linie von links oben nach rechts unten: Absatz (8) - Flur (0) - Kellertreppe 1..10 - fuenf Fliesen - Kante y 7.43 - Stufe 11 (z -2.42). Kreidezahlen 1..11 stehen auf der Schnittflaeche unter jeder Stufe (Anker zahl1..zahl11).
Figuren bei x 0. s: Keller mit Geruempel, sf: Keller im Fest-Zustand."""
from e16_treppe import *
import e11_haus as eh

SX_ = .49


def schneide_x(x0, m=SCHNITT):
    """Wie e11_bhilfe.schneiden, aber alles mit x > x0 faellt weg."""
    bpy.context.view_layer.update()
    mm = mat(m, .85)
    for o in list(bpy.context.scene.objects):
        if o.type not in ('MESH', 'CURVE', 'FONT'):
            continue
        X = [(o.matrix_world @ v.co).x for v in o.data.vertices] if o.type == 'MESH' else [(o.matrix_world @ Vector(c)).x for c in o.bound_box]
        if not X or max(X) <= x0 + 1e-4:
            continue
        if min(X) >= x0 - 1e-3:
            bpy.data.objects.remove(o); continue
        if o.type != 'MESH':
            dg = bpy.context.evaluated_depsgraph_get()
            q = bpy.data.objects.new('cut', bpy.data.meshes.new_from_object(o.evaluated_get(dg)))
            bpy.context.scene.collection.objects.link(q); q.matrix_world = o.matrix_world.copy()
            for a in ('visible_shadow', 'visible_diffuse', 'visible_glossy', 'visible_camera'):
                setattr(q, a, getattr(o, a))
            bpy.data.objects.remove(o); o = q
        else:
            o.data = o.data.copy()
        bm = bmesh.new(); bm.from_mesh(o.data); bm.transform(o.matrix_world)
        r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(x0, 0, 0), plane_no=(1, 0, 0), clear_outer=True)
        e = [x for x in r['geom_cut'] if isinstance(x, bmesh.types.BMEdge)]
        o.data.materials.append(mm); k = len(o.data.materials) - 1
        if e:
            try:
                for f in bmesh.ops.edgeloop_fill(bm, edges=e)['faces']:
                    f.material_index = k; f.smooth = False
            except Exception:
                pass
        bm.transform(o.matrix_world.inverted()); bm.to_mesh(o.data); bm.free()


def platte(pts, x0, x1, m):
    """Umriss (y, z), Platte von x0 bis x1."""
    return prism(pts, x1 - x0, m, ((x0 + x1) / 2, 0, 0), (0, 0, 90))


def keller(fest):
    w, w2 = mat('#d9bf94', .92, noise=.12, noise_scale=1.5), mat('#c4a679', .92, noise=.12, noise_scale=1.5)
    kiste(-2.85, 4.3, KZ, .1, 6.3, 2.06, w, 0); kiste(-1.7, 1.15, KZ, 2.2, .1, 2.06, w2, 0)
    kiste(-1.15, 5.72, -.15, 3.4, 6.58, .15, mat(SCHNITT, .85), 0); kiste(-1.75, 1.8, -.15, 2.2, 1.27, .15, mat(SCHNITT, .85), 0)
    kiste(-2.85, 1.25, 0, .1, 2.6, 2.9, mat('#cfa27a', .92, noise=.05), 0)
    for i in range(5):                                              # fuenf Fliesen, je genau 1 m
        for x0, x1 in ((-2.8, -1.8), (-1.79, -.8), (-.79, SX_ + .3)):
            box((x0 + x1) / 2, 2.43 + i + .5, KZ - .1, x1 - x0 - .012, .988, .1, mat(('#f3e6cb', '#e6d3b0')[i % 2], .35, noise=.06, noise_scale=3), .008)
    kiste(-1.7, 1.8, KZ - .1, 2.2, 1.25, .098, mat('#e6d3b0', .4), 0)
    kiste(-1.15, 4.28, KZ - .16, 3.4, 6.26, .07, mat('#8a7a66', .9), 0)
    # Regal mit Marmelade an der Rueckwand
    h = mat('#a5703c', .6, wood=True)
    bau(lambda: ([box(0, -.17, z, 1.5, .32, .035, h, .006) for z in (.25, .75, 1.25, 1.7)], [box(s * .75, -.17, 0, .04, .32, 1.75, h, .006) for s in (-1, 1)],
                 [(cyl(-.6 + i * .15, -.18, z + .035, .048, .11, mat(('#c2332d', '#e8864a', '#8a3f7f', '#f2b63c')[(i * 3 + j) % 4], .15, emit=.05), seg=16), cyl(-.6 + i * .15, -.18, z + .145, .05, .025, mat('#f7e8cb', .7), seg=16)) for j, z in enumerate((.25, .75, 1.25)) for i in range(9)]), -2.8, 3.3, KZ, 90)
    # Kellerfenster an der Rueckwand
    bau(lambda: (box(0, -.02, 1.45, .9, .06, .5, mat(LEISTE, .6), .01), box(0, -.045, 1.49, .8, .03, .42, verlauf([(0, '#9fc0b0'), (1, '#cfe0ec')], .9), 0), box(0, -.07, 1.49, .03, .02, .42, mat(LEISTE, .6), 0)), -2.8, 5.0, KZ, 90)
    if fest:
        bau(lambda: (box(0, 0, .72, 1.9, .75, .03, mat('#f7f1e4', .95), .008), box(0, -.38, .42, 1.9, .012, .3, mat('#f7f1e4', .95), 0), [box(a * .85, b * .3, 0, .06, .06, .72, h, .006) for a in (-1, 1) for b in (-1, 1)]), -1.5, 4.4, KZ, 90)
        bau(lambda: (box(0, 0, .55, .55, .42, .16, mat('#c2553d', .5), .02), cyl(0, 0, .71, .17, .015, '#2a2430'), tube([(.12, .1, .72), (.18, .16, .9), (.3, .2, 1.05)], .02, mat(MESSING, .3, .7)), cyl(.34, .2, .98, .06, .3, mat(MESSING, .3, .7), r2=.2, rot=(20, 35, 0)), box(0, 0, 0, .6, .45, .55, h, .012)), -1.9, 6.4, KZ, 90)
        for i, (x, y, z, c) in enumerate(((-1.4, 3.1, -.62, '#f2b63c'), (-1.0, 4.1, -.55, '#e8864a'), (-1.5, 5.1, -.62, '#5fae8a'), (-1.0, 6.1, -.56, '#e2708a'), (-1.6, 2.4, -.6, '#4f9fd0'))):
            o = ball(x, y, z, .15, mat(c, .8, emit=1.3), scale=(1, 1, .9), sub=4); o.visible_shadow = False; tube([(x, y, z + .14), (x, y, -.15)], .004, '#5a4a4a')
            if i % 2 == 0:
                point(x + .3, y, z - .2, 9, '#ffcf8c', .15)
    else:
        bau(eh.umzug if False else (lambda: (karton(.55, .45, .4), bau(lambda: karton(.42, .36, .3, c='#d3a56a'), .05, 0, .41, 12))), -1.9, 4.6, KZ, 80)
        bau(lambda: karton(.5, .4, .36), -1.7, 5.4, KZ, 100); bau(lambda: (box(0, 0, .72, 1.4, .7, .04, h, .01), [box(a * .62, b * .28, 0, .06, .06, .72, h, .006) for a in (-1, 1) for b in (-1, 1)]), -2.2, 6.3, KZ, 90)
    # Kohlenkammer: Wand mit Oeffnung, halb offene Holztuer, eine Stufe tiefer, dunkel
    kiste(-1.7, 7.5, KZ, 2.2, .12, 2.06, w2, 0); kiste(0, 7.5, -.24, 1.3, .12, .1, mat('#8a5a34', .6, wood=True), 0)
    bau(lambda: ([box(-.07 - i * .14, 0, .02, .13, .035, 1.9, mat(('#8a5a34', '#7f5230')[i % 2], .7, wood=True), .006) for i in range(6)], [box(-.42, -.03, z, .82, .03, .1, mat('#6d4526', .7, wood=True), .006) for z in (.3, 1.5)]), -.58, 7.42, KZ, 128)
    dk = mat('#3a3348', .95, noise=.25, noise_scale=3)
    kiste(-1.3, 8.35, KZ - KH - .1, 3.7, 1.72, .1, dk, 0); kiste(-2.0, 8.35, KZ - KH, .1, 1.7, 2.3, dk, 0); kiste(-.8, 9.15, KZ - KH, 2.7, .1, 2.3, dk, 0)
    kiste(-.6, 7.43 + .05, KZ - KH, 2.3, .1, KH - .02, mat('#8a7f8a', .9), 0)
    R = random.Random(8)
    for i in range(70):
        a, r = R.uniform(0, 6.28), R.random() ** .6
        ball(-1.2 + math.cos(a) * r * .65, 8.6 + math.sin(a) * r * .5, KZ - KH + .06 + (1 - r) * .5 * R.random(), R.uniform(.05, .1), mat('#241f2c', .5), scale=(1, .8, .7), sub=1)


def wohnung():
    """Ueber dem Keller: eure Kueche und Stube, Boden z 0; darueber Frau Beckers Wohnung, angeschnitten."""
    r = mat('#8fbfa8', .92, noise=.05)
    kiste(-2.85, 5.8, 0, .1, 6.8, 2.7, r, 0); kiste(-1.2, 2.5, 0, 3.4, .1, 2.7, mat('#a3ccb6', .92), 0)
    kiste(-1.15, 5.8, .001, 3.4, 6.6, .03, mat('#c98d50', .5, wood=True), 0)
    h = mat('#c98746', .5, wood=True)
    bau(lambda: (box(0, -.3, 0, 2.6, .6, .86, mat('#f2ead6', .5), .012), box(0, -.3, .86, 2.64, .64, .04, h, .01), [box(-1.05 + i * .52, -.61, .1, .48, .02, .7, mat('#5f8fb0', .5), .008) for i in range(5)],
                 box(0, -.17, 1.6, 2.2, .34, .6, mat('#5f8fb0', .5), .012), [box(-.82 + i * .55, -.35, 1.64, .5, .02, .52, mat('#7aa6c4', .5), .008) for i in range(4)], cyl(.5, -.3, .9, .12, .16, mat('#d9604a', .3)), cyl(-.6, -.3, .9, .08, .2, mat('#f2b63c', .4))), -2.8, 4.4, 0, 90)
    bau(lambda: (box(0, 0, .72, 1.3, .8, .04, h, .01), [cyl(a * .5, b * .3, 0, .035, .72, h) for a in (-1, 1) for b in (-1, 1)], cyl(0, 0, .76, .14, .06, mat('#fffaf0', .3), r2=.18), [ball(.07 * a, .05 * b, .83, .05, mat('#d9402f', .4), sub=2) for a, b in ((-1, 0), (1, -1), (0, 1))]), -1.3, 6.8, 0, 90)
    haengelampe(-1.3, 6.8, 1.75, 2.7, '#d9604a', .24, 2.2, 14)
    bau(lambda: (box(0, -.03, 1.0, 1.3, .06, 1.2, mat(LEISTE, .6), .01), box(0, -.05, 1.06, 1.18, .04, 1.08, verlauf([(0, '#a9c8a8'), (1, '#cfe3f0')], .9), 0), box(0, -.08, 1.06, .035, .02, 1.08, mat(LEISTE, .6), 0)), -2.8, 7.4, 0, 90)
    kiste(-1.15, 5.71, 2.7, 3.4, 6.6, .18, mat(SCHNITT, .85), 0)
    kiste(-2.85, 4.6, 2.88, .1, 9.2, 2.7, mat('#e0a89a', .92, noise=.05), 0); kiste(-1.2, .05, 2.88, 3.4, .1, 2.7, mat('#e8b9ac', .92), 0)
    bau(lambda: (box(0, -.2, 0, 1.6, .4, .8, h, .012), box(0, -.45, .0, .01, .01, .01, h, 0), cyl(-.4, -.2, .8, .06, .16, mat('#5f8fb0', .3)), box(.3, -.2, .8, .5, .2, .34, mat('#8a4f26', .5, wood=True), .012)), -2.8, 3.0, 2.88, 90)
    bau(lambda: (box(0, -.4, .2, 1.9, .8, .25, mat('#b86a78', .95), .06), box(0, -.12, .3, 1.9, .24, .6, mat('#b86a78', .95), .08)), -2.8, 6.2, 2.88, 90)
    kiste(-1.15, 9.1, -.15, 3.4, .16, 6, mat(SCHNITT, .85), 0)


def erde():
    e, x1 = mat('#8a6444', .95, noise=.35, noise_scale=1.4, bump=.4), SX_ + .004
    st = [(0, -.17)]
    for k in range(1, 10):
        st += [(ky(k), -KH * k - .22), (ky(k + 1), -KH * k - .22)]
    st += [(2.43, KZ - .15), (7.43, KZ - .15), (7.43, KZ - KH - .1), (9.2, KZ - KH - .1), (9.2, -.02), (12, -.02), (12, -7), (-11, -7), (-11, -.02), (-6.94, -.02), (-6.94, -.17)]
    platte(st, -3.4, x1, e)
    g = mat('#7fae5a', .95, noise=.3, noise_scale=3)
    for a, b in ((-11, -6.94), (9.2, 12)):
        kiste(-1.4, (a + b) / 2, -.03, 3.9, b - a, .06, g, 0)
    R = random.Random(12)
    for i in range(120):                                             # Steine in der Erde
        y, z = R.uniform(-9, 11), R.uniform(-5.4, -.4)
        oben = -.35 if y < 0 else -.4 - .815 * y if y < 2.43 else -2.55 if y < 7.43 else -2.75 if y < 9.2 else -.3
        if z < oben - .3:
            ball(x1 - .01, y, z, R.uniform(.03, .1), mat(R.choice(('#a5866a', '#6d4d34', '#b99a7a', '#75706e')), .95), scale=(.35, 1.3, .8), sub=2)
    kr = mat(KREIDE, .95, emit=.55)
    for k in range(1, 11):
        zahl(k, x1 + .004, ky(k) + KT / 2, -KH * k - (.41 if k < 10 else .36), .3 if k < 10 else .36, (90, 0, 90), kr)
    zahl(11, x1 + .004, 7.43 + .3, KZ - KH - .32, .42, (90, 0, 90), kr)


def bauen(v, g):
    fest, voll = v in ('sf', 'sp'), v == 'sf'                          # sp: Keller im Fest-Zustand, Flur aufgeraeumt (10: links damals, rechts heute)
    g['grundwand'](hinten=(0, 1.45), rechts=[(-2.45, -1.35, 1.05, 2.15), (-5.2, -4.0, 0, 2.2)], vorn=(1.45,))
    musterboden(g['XL'], g['XR'], g['SY'], 0, .35); plattenboden(g['XL'], -g['SB'] - .02, g['YV'], g['SY'], .3)
    kiste(.2, g['YV'] / 2, -.17, 4.5, -g['YV'] + .2, .06, mat(SCHNITT, .85), 0)
    g['treppenhaus'](); g['lauf'](0, g['ST'], -1, zu=False); g['gelaender'](-g['SB'] + .02, g['ST'], -1); g['gelaender'](g['SB'] - .02, g['ST'], -1)
    kiste(.2, g['SY'] / 2, g['HF'], 4.4, -g['SY'], g['ST'] - g['HF'], mat(SCHNITT, .85), 0)
    kiste(-1.95, g['SY'] / 2, g['ST'], .1, -g['SY'], 2.7, mat('#f1dab6', .9), 0)
    g['kellertuer'](); g['grundkram']('v' if voll else 't')
    if voll:
        g['kellersachen'](False)
    kellertreppe(zahlen=False)
    for o in [o for o in bpy.context.scene.objects if o.type == 'LIGHT']:
        bpy.data.objects.remove(o)
    keller(fest); wohnung()
    schneide_x(SX_)
    # Regentonne, Himmel aussen
    erde()
    himmel_ = [(0, '#ffe9c4'), (.35, '#d9e8ef'), (1, '#93c4e6')] if not fest else [(0, '#d3cfd6'), (.4, '#b9c4d2'), (1, '#8fa3ba')]
    licht_egal([kiste(-9, 1, -3, .05, 60, 22, verlauf(himmel_, 1.0), 0)])
    bl._world('#e6dcd2', '#e6dcd2', .5)
    flaechenlicht(6.5, -2.6, 4.2, 6, 3, 210, '#fff0da', (0, -2.2, 1.0)); flaechenlicht(6.5, 5.0, 3.6, 6, 3, 190, '#ffecd0', (0, 5.0, .6)); flaechenlicht(6.0, 3.2, -.9, 6, 1.4, 120, '#ffdfb2', (0, 3.4, -1.4))
    point(-.6, -1.8, 2.2, 30, '#ffe0b0', .15); point(-.9, 4.4, -.6, 26, '#ffce8c', .15); point(-1.1, 8.2, -.9, 5, '#7f8fff', .2); point(-1.2, -5.8, 2.6, 20, '#ffd9a6', .2); point(-1, 5, 2.2, 24, '#ffe6c0', .2)
    A = {'flur': (0, -1.0, 0), 'kante': (0, 7.4, KZ), 'elf': (0, 7.9, KZ - KH)}
    for k in range(1, 9):
        A['hoch%d' % k] = (0, g['sy'](k) - .14 if k < 8 else g['YA'] - .4, .18 * k)
    for k in range(1, 11):
        A['runter%d' % k] = (0, ky(k) + KT / 2 if k < 10 else 2.65, -KH * k); A['zahl%d' % k] = (SX_, ky(k) + KT / 2, -KH * k - (.41 if k < 10 else .36))
    A['zahl11'] = (SX_, 7.73, KZ - KH - .32)
    for i in range(6):
        A['fliese%d' % i] = (0, 2.43 + i, KZ)
    camera((14.8, 1.25, .75), (0, 1.25, .26), 34)
    render('e16_haus', v, A, exposure=.0)
