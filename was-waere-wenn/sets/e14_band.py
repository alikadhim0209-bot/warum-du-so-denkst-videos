"""Folge 14, Teil C: endloses Strassenband (64 m, nahtlos) fuer die Busfenster. Drei Schichten, seitlich ohne Perspektive gerechnet, freigestellt:
 build/plates/e14_band_{fern,mitte,nah}.png, 50 Bildpunkte je Meter, unterer Rand = Boden z 0, Hoehe 10 m.
 Aufruf: python3 sets/e14_band.py   (rund 1 min). Benutzt von shots3d/_teil_c.js (draussen)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_bhilfe import *
import bl, random, math
LANG, HOCH, PX = 64, 10, 50


def laub(x, z, r, c, y=0, n=3):
    for i in range(n):
        ball(x + random.uniform(-.5, .5) * r, y + random.uniform(-.2, .2), z + random.uniform(-.3, .3) * r, r * random.uniform(.6, .9), mat(c, .95, noise=.4, noise_scale=5, bump=.8), lumpy=.45, sub=4)


def baum(x, h, c):
    cyl(x, 0, 0, .14, h * .6, mat('#7a563a', noise=.3), r2=.09)
    for i in range(7):
        a = i * .9; laub(x + math.cos(a) * h * .17, h * .72 + math.sin(a) * h * .14, h * .15, c, 0, 2)


def haus(x, w, h, wand, dach, laden, licht):
    box(x, 1.5, 0, w, 3, h, mat(wand, .9, noise=.06, noise_scale=2), .02); box(x, -.03, 0, w + .06, .06, .45, mat('#b9a48c', .9, noise=.15), .01)
    prism([(-w / 2 - .45, 0), (w / 2 + .45, 0), (w * .12, w * .42), (-w * .12, w * .42)], 3.6, mat(dach, .85, noise=.25, noise_scale=9, bump=.5), (x, 1.5, h))
    for i in range(12):
        box(x, -.32, h + .02 + i * w * .034, max(.5, (w + .9) * (1 - i / 14)), .02, .02, mat('#7a3f34', .9), 0)
    box(x + w * .25, 1.2, h + w * .2, .5, .5, w * .3, mat('#a5614a', .9, noise=.2), .02)
    n = max(2, int(w / 2.2)); g = 0
    for f in range(2):
        for i in range(n):
            fx = x - w / 2 + (i + .5) * w / n; z = .95 + f * 2.7
            if f == 0 and i == n // 2:
                box(fx, -.05, .1, 1.05, .08, 2.1, mat('#fff6e4', .6), .02); box(fx, -.1, .1, .86, .06, 2.0, mat(laden, .6), .02); box(fx, -.4, 0, 1.4, .8, .12, mat('#cbbba6', .9), .02); continue
            an = random.random() < licht
            box(fx, -.04, z, 1.0, .08, 1.25, mat('#fff6e4', .6), .015); box(fx, -.075, z + .06, .86, .04, 1.13, mat('#ffd890', .4, emit=1.3) if an else mat('#8fa9c4', .2), .005)
            box(fx, -.1, z + .06, .04, .03, 1.13, mat('#fff6e4', .6), 0); box(fx, -.1, z + .62, .86, .03, .04, mat('#fff6e4', .6), 0)
            for s in (-1, 1):
                box(fx + s * .7, -.06, z, .34, .05, 1.25, mat(laden, .7), .01)
            if f and i % 2:
                box(fx, -.2, z - .16, 1.0, .22, .16, mat('#a5614a', .9), .02)
                for q in range(9):
                    ball(fx - .42 + q * .105, -.22, z + .05, .085, mat(('#e2557a', '#fff1d6', '#5f9f5a')[q % 3], .9), sub=2)


def fern():
    x, i = 4.0, 0
    W = [('#eec48f', '#b8523a', '#3d8f86'), ('#dfe3cf', '#8f4a3c', '#3f7fb8'), ('#f0b9a0', '#a8503c', '#fff1d6'), ('#f5dda6', '#7a5a5a', '#5f9f7a'), ('#c9d6df', '#b8523a', '#d9624a'), ('#eed3b4', '#8f4a3c', '#7a5f9f')]
    for w, h in ((8, 5.4), (7, 5.0), (9, 5.6), (7.4, 5.1), (8.4, 5.5), (7, 4.9)):
        haus(x, w, h, *W[i], .22); i += 1; x += w / 2 + 3.2 + 3.6
        baum(x - 4.9, random.uniform(5, 7), ('#5a8f4a', '#6b9a4c', '#4f8550')[i % 3])


def mitte():
    for i in range(0, 64, 8):                                        # Hecke, Lattenzaun, Mauer im Wechsel
        art = (i // 8) % 4
        if art in (0, 2):
            for q in range(22):
                laub(i + .2 + q * .36, .55, .5, ('#4f8a46', '#5f9a4c')[art // 2], 0, 1)
        elif art == 1:
            for q in range(38):
                prism([(-.055, 0), (.055, 0), (.055, .88), (0, .97), (-.055, .88)], .03, mat('#f6ead2', .8), (i + .15 + q * .205, 0, .06), bevel=.004)
            for z in (.3, .7):
                box(i + 4, .04, z, 7.9, .04, .08, mat('#e6d7ba', .8), .005)
        else:
            box(i + 4, 0, 0, 7.8, .3, .6, mat('#c9a184', .95, noise=.25, noise_scale=8, bump=.4), .03); box(i + 4, 0, .6, 7.9, .4, .08, mat('#e2cdb0', .9), .02)
            for q in range(14):
                laub(i + .5 + q * .53, .85, .24, ('#d9708f', '#5f9a4c', '#f2c46a')[q % 3], .1, 1)
    for x in (11.5, 27.4, 41.0, 58.5):
        baum(x, 4.2, '#6fa04e')
    for x, c in ((20, '#3f7fb8'), (47, '#d9624a')):                  # Muelltonnen, Fahrrad
        box(x, -.35, .05, .55, .5, .95, mat('#4a5568', .7), .04); box(x, -.35, 1.0, .6, .56, .08, mat(c, .6), .03)


def nah():
    for x in (6, 22, 38, 54):                                        # Strassenlaternen
        d = mat('#39405a', .5, .3)
        cyl(x, 0, 0, .075, 5.0, d, r2=.045, bevel=.01); cyl(x, 0, 0, .13, .5, d, r2=.09, bevel=.02); tube([(x, 0, 4.9), (x + .15, 0, 5.3), (x + .7, 0, 5.4)], .035, d); box(x + .95, 0, 5.32, .6, .2, .1, mat('#fff0c8', .4, emit=1.6), .03)
    for x in (14.2, 46.5):
        baum(x, 5.6, '#5f9448')
    for x, c in ((30, '#7fb0a8'), (60, '#c98a5c')):                  # parkendes Auto
        P_ = [(-2.1, .35), (2.1, .35), (2.12, .8), (1.9, .98), (1.15, 1.06), (.6, 1.5), (-1.0, 1.52), (-1.7, 1.02), (-2.1, .9)]
        prism(P_, 1.5, mat(c, .35), (x, 0, 0), bevel=.06); prism([(-.9, 1.06), (.95, 1.06), (.5, 1.42), (-.85, 1.44)], 1.54, mat('#33405a', .2), (x, 0, 0), bevel=.02)
        for s in (-1.3, 1.3):
            cyl(0, 0, 0, .34, .2, mat('#2b2d3d', .9), rot=(90, 0, 0), bevel=.03).location = (x + s, -.72, .34); cyl(0, 0, 0, .19, .04, mat('#c9ced6', .4, .5), rot=(90, 0, 0)).location = (x + s, -.84, .34)


if __name__ == '__main__':
    for name, fn in (('fern', fern), ('mitte', mitte), ('nah', nah)):
        reset(5); random.seed(3)
        L = bau(fn)
        for dx in (-LANG, LANG):                                         # nahtlos
            for o in L:
                q = o.copy(); q.location.x += dx; bpy.context.scene.collection.objects.link(q)
        bl._world('#c9d3ea', '#ffdcbc', .75); bl._sun((62, 0, 40), 2.6, '#ffd2a0', 2.0)
        c = camera((LANG / 2, -30, HOCH / 2), (LANG / 2, 0, HOCH / 2), 30); c.data.type = 'ORTHO'; c.data.ortho_scale = LANG
        s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = LANG * PX, HOCH * PX; s.render.film_transparent = True; s.cycles.samples = 12
        s.render.image_settings.file_format, s.render.image_settings.color_mode = 'PNG', 'RGBA'; s.render.filepath = os.path.join(bl.OUT, 'e14_band_%s.png' % name)
        bpy.ops.render.render(write_still=True)
