"""Gemeinsamer Orte-Baukasten (Häuser, Möbel, Laternen, Bäume ...). Wird von allen ort_*.py benutzt."""
import random
from lib import *

# CINEMATIC-NATURAL-Palette (ruhig, nicht übersättigt)
SCHNEE = '#e4eaf2'; HOLZ = '#6b4a30'; HOLZ_H = '#8a6642'; HOLZ_D = '#4a3322'; ZIEGEL = '#8a4c3c'; PUTZ = '#cbbd9e'; STEIN = '#8d8f94'


def grp(name, loc=(0, 0, 0), rotz=0):
    e = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(e)
    e.location = loc; e.rotation_euler = (0, 0, math.radians(rotz)); return e


def boden(name, w, d, farbe, z=0, dicke=.3, rough=.95, loc=(0, 0)):
    return box(name, (loc[0], loc[1], z - dicke / 2), (w, d, dicke), M(farbe, rough))


def tisch(name, loc, w, d, h, farbe=HOLZ_H, p=None):
    m = M(farbe, .8); box(name + '_platte', (loc[0], loc[1], loc[2] + h - .025), (w, d, .05), m, bevel=.01, parent=p)
    for i, (sx, sy) in enumerate(((1, 1), (-1, 1), (1, -1), (-1, -1))):
        box(f'{name}_bein{i}', (loc[0] + sx * (w / 2 - .05), loc[1] + sy * (d / 2 - .05), loc[2] + h / 2 - .025), (.06, .06, h - .05), m, parent=p)


def stuhl(name, loc, farbe=HOLZ, rotz=0, p=None, h=.45):
    m = M(farbe, .8); g = grp(name, loc, rotz)
    box(name + '_sitz', (0, 0, h), (.42, .42, .04), m, parent=g)
    for i, (sx, sy) in enumerate(((1, 1), (-1, 1), (1, -1), (-1, -1))): box(f'{name}_b{i}', (sx * .18, sy * .18, h / 2), (.04, .04, h), m, parent=g)
    box(name + '_lehne', (0, .2, h + .25), (.42, .035, .45), m, parent=g); return g


def bank(name, loc, l=1.6, farbe=HOLZ, rotz=0):
    g = grp(name, loc, rotz); m = M(farbe, .8); eisen = M('#2b2b2e', .5, metal=.6)
    box(name + '_sitz', (0, 0, .46), (l, .42, .05), m, parent=g); box(name + '_lehne', (0, .2, .72), (l, .04, .38), m, parent=g)
    for sx in (-1, 1):
        box(f'{name}_fuss{sx}', (sx * (l / 2 - .08), 0, .23), (.05, .42, .46), eisen, parent=g)
        box(f'{name}_arm{sx}', (sx * (l / 2 - .08), .02, .65), (.05, .4, .05), eisen, parent=g)
    return g


def regal(name, loc, w, h, d, reihen, farbe=HOLZ, items=('#d8cdb8', '#a84a3a', '#c9a24a', '#5a7a6a'), rotz=0, seed=1):
    g = grp(name, loc, rotz); m = M(farbe, .8); rnd = random.Random(seed)
    for sx in (-1, 1): box(f'{name}_seite{sx}', (sx * (w / 2 - .02), 0, h / 2), (.04, d, h), m, parent=g)
    box(name + '_rueck', (0, d / 2 - .01, h / 2), (w, .02, h), M(HOLZ_D, .9), parent=g)
    for r in range(reihen + 1):
        z = .03 + r * (h - .06) / reihen; box(f'{name}_br{r}', (0, 0, z), (w, d, .04), m, parent=g)
        if r < reihen:
            x = -w / 2 + .1
            while x < w / 2 - .12:
                bw = rnd.uniform(.06, .16); bh = rnd.uniform(.08, .22)
                if rnd.random() < .5: cyl(f'{name}_s{r}_{x:.2f}', (x + bw / 2, 0, z + .02 + bh / 2), bw / 2, bh, M(rnd.choice(items), .8), verts=8, parent=g)
                else: box(f'{name}_k{r}_{x:.2f}', (x + bw / 2, 0, z + .02 + bh / 2), (bw, d * .6, bh), M(rnd.choice(items), .8), parent=g)
                x += bw + .03
    return g


def fenster(name, loc, w, h, glow='#ffcf8a', emit=1.4, rotz=0, rahmen=HOLZ_D, kreuz=True):
    g = grp(name, loc, rotz)
    box(name + '_glas', (0, 0, 0), (w, .02, h), M(glow, emit=emit, name='fenster_glow') if emit else M('#2a3040', .2), parent=g)
    f = M(rahmen, .8)
    for sx in (-1, 1): box(f'{name}_rl{sx}', (sx * w / 2, -.01, 0), (.05, .06, h + .05), f, parent=g)
    for sz in (-1, 1): box(f'{name}_rq{sz}', (0, -.01, sz * h / 2), (w + .05, .06, .05), f, parent=g)
    if kreuz: box(name + '_k1', (0, -.015, 0), (.03, .04, h), f, parent=g); box(name + '_k2', (0, -.015, 0), (w, .04, .03), f, parent=g)
    return g


def tuer(name, loc, w, h, farbe=HOLZ, rotz=0, griff=True, offen_grad=0):
    g = grp(name, loc, rotz); m = M(farbe, .85)
    blatt = grp(name + '_blatt', (-w / 2, 0, 0), offen_grad); blatt.parent = g
    box(name + '_b', (w / 2, 0, h / 2), (w, .06, h), m, bevel=.008, parent=blatt)
    for i in range(1, 4): box(f'{name}_pl{i}', (i * w / 4, -.032, h / 2), (.012, .005, h - .1), M(HOLZ_D, .9), parent=blatt)
    if griff: sph(name + '_griff', (w - .08, -.05, h * .5), .025, M('#b9a870', .3, metal=.8), seg=6, parent=blatt)
    return g


def laterne_papier(name, loc, r=.18, farbe='#c0302a', licht=True, p=None):
    g = grp(name, loc)
    sph(name + '_k', (0, 0, 0), r, M(farbe, .7, emit=1.3, name='lat'), scale=(1, 1, 1.25), seg=10, parent=g)
    cyl(name + '_ob', (0, 0, r * 1.2), r * .45, .035, M('#1b1512'), verts=8, parent=g); cyl(name + '_un', (0, 0, -r * 1.2), r * .45, .035, M('#1b1512'), verts=8, parent=g)
    if licht: META['lichter'].append({'name': name, 'pos': t3(loc), 'farbe': farbe, 'staerke_w': 18, 'flackern': True}); _lights_add(loc, farbe, 22)
    return g


def _lights_add(loc, farbe, e):
    import lib; lib._lights.append(('POINT', loc, farbe, e))


def kerze(name, loc, h=.12):
    cyl(name + '_wachs', (loc[0], loc[1], loc[2] + h / 2), .014, h, M('#efe6cf', .6), verts=8)
    f = sph(name + '_flamme', (loc[0], loc[1], loc[2] + h + .018), .012, M('#ffd27a', emit=4, name='flamme'), scale=(.7, .7, 1.6), seg=6)
    anim(f, 'flicker', staerke=.25)
    META['lichter'].append({'name': name, 'pos': t3((loc[0], loc[1], loc[2] + h + .03)), 'farbe': '#ffc070', 'staerke_w': 6, 'flackern': True}); _lights_add((loc[0], loc[1], loc[2] + h + .03), '#ffc070', 10)


def haus_jp(name, loc, w, d, h, wand=PUTZ, holz=HOLZ, dach='#4d5262', schnee=True, rotz=0, stockwerke=1, fenster_glow=True, balkon=False):
    """Japanisches Holzhaus: Putzwand, Holzbalken, Satteldach mit Schnee, Fenster mit Licht (Vorderseite = -Y)."""
    g = grp(name, loc, rotz); hh = h * stockwerke; wm = M(wand, .95); hm = M(holz, .85)
    box(name + '_wand', (0, 0, hh / 2), (w, d, hh), wm, parent=g)
    for i in range(int(w // 1.6) + 1):
        x = -w / 2 + i * w / max(1, int(w // 1.6)); box(f'{name}_pf{i}', (x, -d / 2 - .01, hh / 2), (.1, .04, hh), hm, parent=g)
    for s in range(stockwerke + 1): box(f'{name}_gurt{s}', (0, -d / 2 - .01, s * h), (w + .05, .05, .14), hm, parent=g)
    ro = giebel(name + '_dach', (0, 0, hh), w, d, h * .55, M(dach, .8), ueber=.5); ro.parent = g; ro.location = (0, 0, hh)
    if schnee:
        sn = giebel(name + '_schnee', (0, 0, hh + .06), w * .98, d * .99, h * .55, M(SCHNEE, .95), ueber=.52); sn.parent = g; sn.location = (0, 0, hh + .07)
    for s in range(stockwerke):
        for i in range(max(1, int(w // 2.4))):
            x = -w / 2 + (i + .5) * w / max(1, int(w // 2.4))
            fenster(f'{name}_f{s}_{i}', (x, -d / 2 - .03, s * h + h * .55), 1.0, h * .38, glow='#ffc77a' if fenster_glow else '#2a3040', emit=1.2 if fenster_glow else 0, rahmen=holz).parent = g
    if balkon:
        for i in range(int(w / .25)): box(f'{name}_gel{i}', (-w / 2 + i * .25, -d / 2 - .45, h + .5), (.04, .04, .9), hm, parent=g)
        box(f'{name}_gelh', (0, -d / 2 - .45, h + .98), (w, .06, .06), hm, parent=g); box(f'{name}_balk', (0, -d / 2 - .3, h), (w, .7, .08), hm, parent=g)
    return g


def mauer(name, a, b, h, farbe=ZIEGEL, dicke=.8, z=0, krone=True):
    a, b = Vector(a), Vector(b); l = (b - a).length; mid = (a + b) / 2; ang = math.degrees(math.atan2(b.y - a.y, b.x - a.x))
    o = box(name, (mid.x, mid.y, z + h / 2), (l, dicke, h), M(farbe, .95), rot=(0, 0, ang))
    if krone: box(name + '_krone', (mid.x, mid.y, z + h + .08), (l, dicke + .2, .16), M('#6e3c30', .9), rot=(0, 0, ang))
    return o


def blueten_baum(name, loc, h=4.0, farbe='#e9b5c0'):
    cyl(name + '_stamm', (loc[0], loc[1], loc[2] + h * .3), .12, h * .6, M('#4a3426'), r2=.08, verts=7)
    for i, (dx, dy, dz, r) in enumerate(((0, 0, .75, .45), (.5, .2, .62, .3), (-.5, -.1, .6, .32), (.15, -.45, .66, .28))):
        sph(f'{name}_kr{i}', (loc[0] + dx * h * .35, loc[1] + dy * h * .35, loc[2] + dz * h), r * h * .55, M(farbe, .9), seg=8, scale=(1, 1, .8))


def berg(name, loc, r, h, farbe='#5d6a82', gipfel_schnee=True):
    cyl(name, (loc[0], loc[1], loc[2] + h / 2), r, h, M(farbe, 1.0), r2=0.01, verts=7)
    if gipfel_schnee: cyl(name + '_s', (loc[0], loc[1], loc[2] + h * .8), r * .28, h * .4, M(SCHNEE, 1.0), r2=0.01, verts=7)


def wald(zentrum, radius, n, hmin=5, hmax=11, seed=3, frei=None):
    rnd = random.Random(seed)
    for i in range(n):
        a = rnd.uniform(0, 6.283); r = rnd.uniform(0, radius); x, y = zentrum[0] + math.cos(a) * r, zentrum[1] + math.sin(a) * r
        if frei and frei(x, y): continue
        tanne(f'tanne{i}', (x, y, 0), rnd.uniform(hmin, hmax))


def schneehaufen(name, loc, r, h):
    sph(name, (loc[0], loc[1], loc[2]), r, M(SCHNEE, 1.0), scale=(1, 1, h / r), seg=9)


def mast(name, loc, h=7, draht_bis=None):
    cyl(name, (loc[0], loc[1], h / 2), .1, h, M('#4a3a2c'), verts=6); box(name + '_arm', (loc[0], loc[1], h - .5), (1.6, .08, .08), M('#4a3a2c'))
    for sx in (-.7, .7): cyl(f'{name}_iso{sx}', (loc[0] + sx, loc[1], h - .4), .04, .12, M('#c8d0c8'), verts=6)


def strasse_laterne(name, loc, h=3.2, farbe='#ffc77a', energie=30):
    cyl(name + '_mast', (loc[0], loc[1], h / 2), .05, h, M('#2b2b30', .6), verts=6)
    box(name + '_arm', (loc[0], loc[1], h), (.4, .05, .05), M('#2b2b30'))
    lampe(name + '_l', (loc[0], loc[1], h - .12), farbe, energie, .1)


def wolken_schnee_hinweis(dichte=900, flug='diagonal'):
    META['partikel'] = dict(typ='schnee', anzahl=dichte, flug=flug)


def regen_hinweis(dichte=2500):
    META['partikel'] = dict(typ='regen', anzahl=dichte, flug='senkrecht-schraeg')
