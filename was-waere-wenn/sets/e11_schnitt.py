"""Folge 11, Baumodul fuer die Ansicht s von e11_flur (Kap. 13): Schnitt durch die Wand zwischen Flur und Nils' Zimmer, Blick nach -y.
Im Bild links der Flur (x > 0, DU mit der Faust), rechts Nils' Zimmer (x < -.1), dazwischen Wand und Tuerblatt im Schnitt. Alles mit y > 0 ist weggeschnitten. Das Tuerblatt ist hier fest eingebaut."""
from e11_haus import *

SY = 0.0


def bauen():
    import e11_bhilfe
    e11_bhilfe.RIEGEL_IMMER = True
    e11_bhilfe.ZU = ('bad', 'du', 'kammer', 'wohnung')                  # alle uebrigen Tueren fest zu
    flur('a', True, treppe=False)
    nils('a', tuerwand=False)
    with grp('nd'):                                                    # Zimmerseite der Wand: duenne Verkleidung in Zimmerfarbe
        lochwand('y', NY0 - .1, SY + .4, NX1, -1, NH, mat(SALB, .9, noise=.05, noise_scale=1.4), [(0, 1.0)], t=.03)
        sock('d', NY0, SY + .4, [(0, 1.0)])
    for o in list(gruppen('nlampen')):
        bpy.data.objects.remove(o)
    G.pop('nlampen')
    haengelampe(-1.75, -.62, 2.12, NH, '#d9a03c', .2, 2.4, 0)
    x = -.05                                                           # Tuer im Schnitt: Rahmen, Blatt, Griff auf beiden Seiten liegt vor dem Schnitt und entfaellt
    bau(lambda: tuer('kassette', '#7a8f5f', '#8fa574'), 0, 0, 0, 90)
    with grp('dach'):
        kiste((NX0 + FX) / 2, -1.5, FH + .001, FX - NX0 + .4, 3.2, .25, mat(SCHNITT, .8), 0)
        kiste((NX0 + FX) / 2, -.6, -.32, FX - NX0 + .4, 1.4, .12, mat(SCHNITT, .8), 0)
    schneiden(SY)
    # Flurseite ohne Klinke und Beschlag: aussen gibt es nur das Vierkantloch (innen bleibt die Klinke)
    import bmesh
    platte, griff = [], []
    bpy.context.view_layer.update()
    for o in [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.data.vertices]:
        V = [o.matrix_world @ v.co for v in o.data.vertices]
        if min(v.x for v in V) < -.2 or max(v.x for v in V) > .2 or max(v.x for v in V) < -.02 or min(v.y for v in V) < -.6 or max(v.z for v in V) > 1.25 or min(v.z for v in V) < .8:
            continue
        print('KLINKE', o.name, len(V), [round(f(v[i] for v in V), 3) for i in range(3) for f in (min, max)], flush=True)
        platte += [v for v in V if -.029 < v.x < -.012]; griff += [v for v in V if v.x > 0]
        bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
        bmesh.ops.delete(bm, geom=[bm.verts[i] for i, v in enumerate(V) if v.x > -.029], context='VERTS'); bm.to_mesh(o.data); bm.free()
    sm = mat(SCHNITT, .8)                                              # saubere Schnittflaechen der Wand, des Rahmens und des Tuerblatts (4 mm vor dem Schnitt)
    kiste(-.05, -.058, LH_, .1, .124, FH + .25 - LH_, sm, 0); kiste(-.05, -.058, 2.0, .1, .124, .07, mat(LEISTE, .55), 0)
    kiste(-.05, -.028, .008, .044, .064, 1.99, mat('#66854c', .6), 0); kiste(-.05, -.058, -.32, .1, .124, .325, sm, 0)
    kiste((NX0 + FX) / 2, -.012, -.2, FX - NX0, .034, .199, sm, 0)      # Bodenkante: deckt die offenen Dielenfugen
    kiste(1.05, -.0, -.001, .86, .012, .0155, mat('#2f6b5c', .9), 0); kiste(-2.0, -.0, -.001, 1.52, .012, .0155, mat('#a8433c', .9), 0)      # Kanten von Laeufer und Teppich
    if platte and griff:                                                 # Vierkantloch, 9 mm, im gedachten Mittelpunkt des Beschlags
        ly, lz = (min(v.y for v in platte) + max(v.y for v in platte)) / 2, sum(v.z for v in griff) / len(griff)
        print('LOCH', round(ly, 3), round(lz, 3), flush=True); kiste(-.0285, ly, lz - .0045, .003, .009, .009, mat('#1c1420', .9), 0)
    for x0, x1 in ((FX + .1, FX + 3), (NX0 - 3, NX0 - .1)):                              # Mauer neben beiden Raeumen
        kiste((x0 + x1) / 2, -.2, -.6, x1 - x0, .4, 4.2, mat(SCHNITT, .8), 0)
    # Licht: beide Seiten warm, links eine Spur heller Flur, rechts Werkstattlampe; dazu weiches Licht von vorn
    bl._world('#e6d2c8', '#e6d2c8', .5)
    for y in (-7.0, -3.7, -.35):
        point(1.05, y, 2.18, 17, '#ffd9a6', .13); spot(1.05, y, 2.1, (1.05, y, 0), 55, '#ffd6a0', 105, .8, .13)
    bau(lambda: point(0, 1.2, 1.7, 42, '#ffcf8c', .15), 0, Y_KU, 0, 90)
    point(-1.75, -.62, 2.0, 24, '#ffd59c', .12); spot(-1.75, -.62, 2.1, (-1.75, -.62, 0), 90, '#ffd8a4', 118, .8, .12)
    flaechenlicht(-.05, 3.6, 2.4, 4.0, 1.6, 34, '#ffe6cc', (-.05, -.5, 1.0))
