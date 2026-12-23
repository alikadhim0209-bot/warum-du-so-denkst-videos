"""Wohnzimmer der Familie (Beispiel-Set). Ansichten: a = Totale, b = Opas Fensterplatz, c = Bodenhoehe/Sofa."""
from bl import *

reset(3)
room(7, 5, 2.9, wall='#f6d7a0', floor='#c98a52', wall2='#e8b36f')
# Fenster hinten rechts mit Vorhaengen (Opas Platz)
for wx in (2.0,):
    window(wx, 2.46, .85, 1.5, 1.45, frame='#ffffff', glass='#a9dcff')
    tube([(wx - 1.1, 2.36, 2.46), (wx + 1.1, 2.36, 2.46)], .025, mat('#8a5a33'))
    for s in (-1, 1):
        for i in range(5):
            cyl(wx + s * (.82 + i * .06), 2.36, .55, .055, 1.9, mat('#e2557a', .95), r2=.045)
# Sofa hinten links
sc = mat('#3f8f88', .95, noise=.12, noise_scale=12)
box(-1.5, 1.75, .12, 2.3, .95, .34, sc, .1)
box(-1.5, 2.15, .4, 2.3, .3, .62, sc, .13)
for s in (-1, 1):
    box(-1.5 + s * 1.12, 1.72, .12, .28, 1.0, .58, sc, .12)
    box(-1.5 + s * .52, 1.68, .44, 1.0, .8, .16, mat('#4da89f', .95, noise=.1), .07)
box(-2.2, 1.85, .62, .42, .16, .4, mat('#ffb03a', .95), .07, 12)
box(-.85, 1.85, .62, .42, .16, .4, mat('#f26a5a', .95), .07, -10)
# Teppich, Couchtisch mit Keksteller (rechts vorne frei)
rug(-.2, .1, 2.1, 1.15)
# Regal links
box(-3.2, .6, 0, .45, 1.5, 1.9, mat('#9c6236', wood=True), .02)
for z in (.35, .85, 1.35):
    for i in range(9):
        c = random.choice(['#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c', '#f4efe2', '#8a5fd0'])
        box(-2.98, .0 + i * .13, z, .1, .1, random.uniform(.26, .36), c, .01)
# Bilder, Stehlampe, Pflanze
picture(-2.1, 2.48, 1.55, .8, .62, '#8fd0ff', '#ffe28a')
picture(-1.05, 2.48, 1.7, .5, .66, '#ffb38a', '#fff3d6', frame='#ffffff')
picture(.1, 2.48, 1.5, .62, .8, '#a9e0b0', '#ffffff')
cyl(.62, 2.05, 0, .16, .04, '#3b3f55'); cyl(.62, 2.05, 0, .02, 1.55, '#3b3f55')
cyl(.62, 2.05, 1.5, .24, .32, mat('#ffe2a0', emit=1.2), r2=.15)
plant(3.1, 2.0, 1.1)
light_room()
point(.62, 1.9, 1.55, 14)

camera((0, -4.6, 1.55), (0, 1, 1.02), 30)
render('wohnzimmer', 'a', {
    'mitte': (0, .1, 0), 'links': (-1.9, .3, 0), 'rechts': (1.5, .3, 0), 'sofa': (-1.5, 1.35, 0),
    'sofasitz': (-1.5, 1.45, 0), 'fenster': (2.0, 1.6, 0), 'vorne': (0, -1.4, 0), 'vornelinks': (-1.6, -1.2, 0), 'vornerechts': (1.7, -1.2, 0)})
camera((1.6, -1.6, 1.25), (2.0, 2, 1.12), 32)
render('wohnzimmer', 'b', {'opa': (2.0, 1.5, 0), 'davor': (1.15, .9, 0)})
camera((-.4, -2.6, .62), (-.5, 1.4, .72), 30)
render('wohnzimmer', 'c', {'sofa': (-1.0, 1.0, 0), 'mitte': (-.2, .2, 0), 'rechts': (.8, .6, 0), 'links': (-1.9, .3, 0)})
