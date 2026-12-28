"""Petersens Vorgarten, Haustuer, Treppe, Lampe (Folge 4, Teil D). Hauswand y=4, Tuer x=0, Podest z=.54, Zaun y=-1.2, Fahrbahn y -3..-8 (z -.12).
Ansichten: a = Mittwochabend, Tuer offen, Lampe aus | b = Nacht, Tuer zu, umgekippter Stuhl | c = Nacht, Tuer offen, Lampe an (Epilog) | d = wie b ohne Stuhl |
e = Nacht, Tuer offen, Lampe aus, Stuhl auf dem Podest (Birne wechseln) | f = wie e, Lampe an.
Bauteile (auch fuer andere Kulissen): e4d_petersen_teile.py. Fahrten: fahrten/e4d_vorgarten.py."""
import bl
from bl import *
from bl import _world, _sun
from e4d_petersen_teile import *

STUHL = (-.95, 1.3, 0)
BIRNE = (-.66, .6, 0)
STUHL_P = (-.42, 3.4, FB)      # Stuhl auf dem Podest (e, f)
ZST = -.12                     # Fahrbahn


def laterne(x, y, z=0, cols=('#ef8a3a', '#2f9f98')):
    """Strassenlaterne mit Schaumstoff-Pulli (Strickringe)."""
    h, c = 3.5, '#39456f'
    cyl(x, y, z, .055, h, c); cyl(x, y, z, .12, .28, c, r2=.07)
    for i in range(13):
        r = .125 + .012 * math.sin(i * 1.7)
        tube([(x + math.cos(k / 24 * 6.283) * (r - .035), y + math.sin(k / 24 * 6.283) * (r - .035), z + .72 + i * .085) for k in range(24)], .05, mat(cols[(i // 2) % 2], .95, noise=.12, noise_scale=30), True)
    cyl(x, y, z + .7, .1, 1.08, cols[0])
    cyl(x, y, z + h, .1, .34, mat('#e6eefc', .2, emit=.12), r2=.16); cyl(x, y, z + h + .34, .2, .13, c, r2=.03); cyl(x, y, z + h - .03, .11, .04, c)


def umgebung(nacht):
    """Gehweg, Fahrbahn, Haeuser gegenueber und daneben. Gibt die Objekte der Gegenseite (eigenes Licht) zurueck."""
    glas, glanz = ('#4a62a8', .16) if nacht else ('#8fa6dc', .3)

    def fen(x, y, z, w=1.1, h=1.3, frame=WEISS, glass=None, rot=0, lit=False, cross=True, sill=True):
        return fenster(x, y, z, w, h, WEISS, glas, rot, False, cross, sill, glanz, '#e9dfe0')
    bl.window = fen
    terrain(300, 300, mat('#5fa53c', .95, noise=.2, noise_scale=1.2), z=-.2, res=4)
    box(0, -5.5, ZST - .1, 90, 5.0, .1, mat('#737a92', .95, color2='#656b83', noise=.1, noise_scale=1.4, bump=.12), 0)
    for i in range(-12, 13):
        box(i * 1.9 + .6, -5.5, ZST, 1.0, .11, .006, mat('#f3f0e2', .9, noise=.15, noise_scale=15), 0)
    platten(-9, 9, -2.86, -1.38, 0, .5, '#dcc3a0'); platten(-14, 14, -9.7, -8.16, 0, .5, '#dcc3a0')
    for s in (-1, 1):
        box(s * 19, -2.12, -.08, 20, 1.48, .08, '#dcc3a0', 0); box(s * 24, -8.93, -.08, 20, 1.54, .08, '#dcc3a0', 0)
    for y, q in ((-2.94, 1), (-8.08, -1)):
        for i in range(-14, 14):
            box(i + .5, y, -.2, .985, .16, .2, mat(ton('#c3c1c4', random.choice([.93, 1, 1.05])), .9, noise=.08), .025)
        for s in (-1, 1):
            box(s * 24, y, -.2, 20, .16, .2, '#c3c1c4', .02)
        for i in range(-50, 50):
            box(i * .25, y - q * .17, -.17, .235, .16, .056, mat(ton('#8b8ea1', random.choice([.92, 1, 1.07])), .9), .01, seg=2)
    box(0, -2.935, .0, 60, .06, .004, mat('#ffffff', .8, emit=.1), 0)          # weisse Linie "fuer die Schnecken"
    for _ in range(350):
        box(random.uniform(-6, 6), random.uniform(-7.8, -3.2), ZST, .025, .018, .004, random.choice(['#8d93aa', '#5d637a', '#99a0b4']), 0, random.uniform(0, 90))
    # Nachbarn links und rechts
    LA, FERN = [], []
    for x, w, wall, roof, sh in ((-9.6, 6.4, '#f7c48c', '#a9483a', '#fff0d8'), (9.8, 6.6, '#f5ab98', '#8f4a3a', '#fff0d8'), (-17.5, 7, '#bfe0a0', '#b5533a', '#fff0d8'), (17.8, 7, '#ffe09a', '#b5533a', '#3f7fd1')):
        house(x, 7.6, w, 6, 5.4, wall, roof, 0, 2, 3, True, sh)
        for s in (-1, 1):
            x0, x1 = sorted((x + s * .7, x + s * (w / 2 + .5)))
            if abs(x) < 12:
                rasen(x0, -1, x1, 4, 22, .07, -.1)
                LA += laubkugeln(hedge, x0, -1.05, x1, -1.05, .9, .55, '#3f8a33')
    for x, y, h, s in [(-5.9, 8.5, 6, 1.3), (5.9, 9, 6, 1.35), (-13.4, 7, 6.2, 1.4), (13.7, 7, 6, 1.4)]:
        FERN += laubkugeln(tree, x, y, h, '#458f33', s=s)
    for x in range(-24, 28, 6):
        FERN += laubkugeln(tree, x + random.uniform(-1, 1), 17 + random.uniform(-1, 1), random.uniform(6, 7.5), '#458f33', s=1.8)
    laterne(-3.3, -2.55)
    # Gegenseite
    with sammeln() as G:
        for x, w, wall, roof, sh in ((-11.2, 6.2, '#bfe0a0', '#c65a3a', '#fff0d8'), (-3.6, 6.6, '#ffc98a', '#a9483a', '#3f9f98'), (4.3, 6.4, '#f3a79a', '#8f4a3a', '#fff0d8'), (12, 6.4, '#a9d6cf', '#c65a3a', '#fff0d8'), (20, 7, '#ffe09a', '#a9483a', '#3f7fd1'), (-19.4, 7, '#c9b6e6', '#a9483a', '#fff0d8')):
            house(x, -15, w, 6, 5.4, wall, roof, 180, 2, 3, True, sh)
        rasen(-13, -11.9, 13, -9.8, 28, .07, -.1)
        L2 = []
        for a, b in ((-14, -11.9), (-10.5, -4.3), (-2.9, 3.6), (5.0, 11.3), (12.7, 15)):
            L2 += laubkugeln(hedge, a, -9.95, b, -9.95, .85, .5, '#4a9a3c')
        for x, y, h, s in ((-7.4, -13.6, 5.8, 1.25), (.35, -14.2, 6.2, 1.3), (8.2, -13.6, 5.8, 1.25), (16, -13, 6, 1.4), (-15.4, -13, 6, 1.4)):
            L2 += laubkugeln(tree, x, y, h, '#4f9e35', s=s)
        for x in range(-24, 28, 6):
            L2 += laubkugeln(tree, x, -23, 7, '#458f33', s=1.9)
        blaetter(L2, .17, 1.3, seed=8)
        laterne(2.3, -8.6, 0, ('#d8527a', '#ffd23e'))
    blaetter(LA, .11, 1.4, seed=7); blaetter(FERN, .19, 1.4, seed=6)
    for o in G.o:
        o.visible_shadow = o.visible_diffuse = False
    return [o for o in G.o if o.type in ('MESH', 'CURVE')]


def gegenlicht(objs, power, c):
    """Eigenes weiches Licht nur fuer die Gegenseite (deren Fassaden sonst im Schatten liegen)."""
    co = bpy.data.collections.new('gegenseite')
    bpy.context.scene.collection.children.link(co)
    for o in objs:
        co.objects.link(o)
    d = bpy.data.lights.new('gegensonne', 'SUN')
    d.energy, d.angle, d.color = power, .05, rgb(c)[:3]
    o = bpy.data.objects.new('gegensonne', d)
    o.rotation_euler = (math.radians(-52), 0, math.radians(28))
    bpy.context.scene.collection.objects.link(o)
    o.light_linking.receiver_collection = co


def sterne(n=170):
    m = mat('#ffffff', 1, emit=1.0)
    for i in range(n):
        a, e = random.uniform(0, 6.283), math.radians(random.uniform(9, 62))
        r = 130
        o = ball(math.cos(a) * math.cos(e) * r, math.sin(a) * math.cos(e) * r, math.sin(e) * r, random.uniform(.18, .42), m, sub=1)
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False


def mond(az, el, r=7):
    a, e, q = math.radians(az), math.radians(el), 128
    o = ball(math.cos(a) * math.cos(e) * q, math.sin(a) * math.cos(e) * q, math.sin(e) * q, r, mat('#fff6d8', 1, emit=1.05, noise=.12, noise_scale=.25), sub=4)
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False


def bauen(v):
    global STUHLTEILE
    reset(41)
    nacht = v != 'a'
    offen = v in 'acef'
    an = v in 'cf'
    G = umgebung(nacht)
    petersen_front('an' if an else 'aus', 'offen' if offen else 'zu', koffer=v == 'a', fenster_licht={'a': .55, 'c': .7, 'e': .45, 'f': .7}.get(v, 0), glas='#5b7cc4' if nacht else '#7fb0d8', glanz=.2)
    petersen_garten()
    STUHLTEILE = []
    if v in 'bd':
        birne_kaputt(*BIRNE, 25)
        STUHLTEILE = kuechenstuhl(*STUHL, 24, liegt=True)
        if v == 'd':                                          # bleibt gebaut (fuer das freigestellte Stuhlbild), aber unsichtbar
            for o in STUHLTEILE:
                o.hide_render = True
    if v in 'ef':
        kuechenstuhl(*STUHL_P, 170)
    if nacht:
        _sun((56, 0, -38), 1.15 if v in 'cef' else 1.9, '#b9ccff', 2.0)
        _world('#1d2f7d', '#5f7fd0', .46 if v in 'cef' else .62)
        gegenlicht(G, 1.1, '#9db6ff')
        sterne(); mond(-128, 30)
    else:
        _sun((66, 0, -52), 2.6, '#ffb888', 2.5)
        _world('#7f8fd8', '#ffc39a', .62)
        gegenlicht(G, 1.5, '#ffbf98')
    camera((0, -5.6, 1.5), (0, 3, 1.75), 27)
    A = {'tuer': (0, 3.92, FB), 'podest': (0, 3.4, FB), 'stufe1': (0, 2.32, .18), 'stufe2': (0, 2.74, .36), 'stufe3': (0, 3.1, FB), 'vor_treppe': (0, 1.6, 0),
         'weg': (0, .1, 0), 'tor': (0, -1.2, 0), 'gehweg': (0, -2.1, 0), 'strasse': (0, -5.5, ZST), 'kuechenstuhl': STUHL, 'birne': BIRNE, 'lampe': LAMPE, 'klinke': klinke_ort('offen' if offen else 'zu'),
         'petersen_liegt': (.42, 1.78, 0), 'du_kniet': (-.1, .7, 0), 'stuhl_podest': STUHL_P, 'kueche': (-.3, 7.8, FB), 'tasse': (.12, 8.3, FB + .765)}
    render('e4d_vorgarten', v, A, exposure=.25 if nacht else 0)


for _v in 'abcdef':
    if '--view' not in sys.argv or sys.argv[sys.argv.index('--view') + 1] == _v:
        bauen(_v)
