"""Kabine des Maehdreschers von innen, Nacht (Folge 12). Bausteine: sets/mais.py
  python3 sets/kabine.py [--view a|b] [--final]   -> build/plates/kabine_<view>.jpg
a = Kamera am Armaturenbrett, Blick auf den Fahrer (Anker 'fahrer' = Punkt unter dem Sitz am Kabinenboden, 'sitz' = Sitzflaeche); Vordergrund = Lenkrad
b = ueber die Schulter nach vorn durch die Scheibe: Schneidwerk, Maisreihen im Licht, Armaturen, Funkgeraet
Der Fahrer sitzt bei x=0, y=0 und schaut nach -y. Kabinenboden liegt 2,0 m ueber dem Acker."""
from mais import *
import mais

FIN = '--final' in sys.argv
ansicht = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'ab'
Z = 2.0                                          # Kabinenboden
B2, VORN, HINTEN, HOCH = 1.06, -1.28, .80, 1.78  # halbe Breite, Frontscheibe, Rueckwand, Decke


def stoffmat(c, c2):
    m = mat(c, .95, noise=.25, noise_scale=60, color2=c2, bump=.35); return m


def innen(blick):
    dunkel, grau, hell, chrom = mat('#23262e', .62, noise=.25, noise_scale=30, bump=.12), mat('#474c57', .7, noise=.18, noise_scale=40, bump=.15), mat('#cdbf9f', .85, noise=.12, noise_scale=50, bump=.2), mat('#b9bcc4', .3, .9)
    stoff, naht = stoffmat('#2f4a58', '#25323c'), mat('#d9a441', .8)
    kautschuk = mat('#16181d', .85, noise=.4, noise_scale=20, color2='#4a3a2b', bump=.3)
    box(0, -.24, Z - .06, 2.2, 2.2, .06, kautschuk, .01)
    for i in range(16): box(-.98 + i * .13, -.3, Z, .02, 1.9, .008, kautschuk, .003)
    box(0, -.24, Z + HOCH, 2.24, 2.2, .1, hell, .04)                                     # Dachhimmel mit Konsole
    box(0, -.98, Z + HOCH - .14, 1.7, .5, .15, dunkel, .05)
    for x in (-.55, .55): cyl(x, -.86, Z + HOCH - .16, .055, .03, grau, bevel=.01); cyl(x, -.86, Z + HOCH - .165, .035, .02, dunkel)      # Duesen
    box(0, -.80, Z + HOCH - .125, .42, .16, .012, mat('#ffe2a8', emit=2.2), .004)            # Innenleuchte
    # Saeulen und Rahmen
    for q in (-1, 1):
        for y, w in ((VORN, .08), (HINTEN - .04, .10)): box(q * B2, y, Z, w, w, HOCH, dunkel, .025)
        box(q * B2, -.24, Z, .06, 2.0, .34, dunkel, .02); box(q * B2, -.24, Z + HOCH - .10, .06, 2.0, .1, dunkel, .02)
        tube([(q * (B2 - .06), -.95, Z + .5), (q * (B2 - .09), -.95, Z + .62), (q * (B2 - .09), -.95, Z + 1.05), (q * (B2 - .06), -.95, Z + 1.16)], .015, naht)
    box(0, VORN, Z, 2.1, .08, .16, dunkel, .02); box(0, HINTEN, Z, 2.14, .06, .72, hell, .02); box(0, HINTEN, Z + HOCH - .16, 2.14, .06, .16, hell, .02)
    box(0, HINTEN - .035, Z + .70, 2.0, .03, .05, dunkel, .01)
    # Sitz
    cyl(0, .08, Z, .20, .05, dunkel, bevel=.01); o = cyl(0, .08, Z + .05, .12, .27, kautschuk, bevel=.02)
    for i in range(5): cyl(0, .08, Z + .07 + i * .05, .14, .028, kautschuk, bevel=.012)
    box(0, .06, Z + .34, .58, .56, .14, stoff, .065, seg=5); box(0, .05, Z + .47, .40, .44, .03, stoffmat('#3a5a6b', '#2c414e'), .015)
    o = box(0, .36, Z + .46, .56, .15, .74, stoff, .07, seg=5); o.rotation_euler = (math.radians(-6), 0, 0); o = box(0, .285, Z + .52, .38, .03, .58, stoffmat('#3a5a6b', '#2c414e'), .015); o.rotation_euler = (math.radians(-6), 0, 0)
    box(0, .47, Z + 1.2, .30, .10, .2, stoff, .05, seg=5)
    for q in (-1, 1):
        box(q * .37, .02, Z + .60, .09, .44, .055, stoff, .025); box(q * .37, .22, Z + .36, .04, .07, .26, dunkel, .01)
    # rechte Konsole (aus Sicht des Fahrers) = x negativ: Fahrhebel, Knoepfe, Bildschirm, Funkgeraet
    k = -.62
    box(k, -.10, Z, .26, .9, .56, dunkel, .03); box(k, -.10, Z + .56, .30, .94, .03, grau, .012)
    cyl(k, -.22, Z + .59, .05, .03, kautschuk, bevel=.01); tube([(k, -.22, Z + .6), (k - .01, -.25, Z + .69), (k - .01, -.26, Z + .73)], .016, chrom); o = ball(k - .01, -.27, Z + .78, .045, mat('#1c1e24', .4), scale=(.8, .9, 1.3), sub=3)
    for i, c in enumerate(('#e8432f', '#ffc21f', '#4fae5a', '#e9e2d0', '#e9e2d0', '#e9e2d0')): cyl(k - .07 + (i % 3) * .07, .02 + (i // 3) * .07, Z + .59, .02, .014, mat(c, .4, emit=.25 if i < 3 else 0), bevel=.004)
    cyl(k + .04, .24, Z + .59, .045, .16, mat('#c9402f', .35), bevel=.012); cyl(k + .04, .24, Z + .75, .04, .05, chrom, bevel=.01)                                                                              # Thermoskanne
    box(k - .06, .28, Z + .59, .12, .18, .07, mat('#4d8fb0', .5), .02)                                                                                                                                       # Brotdose
    # Bildschirm an der Saeule: Karte des Feldes, abgeerntete Bahnen hell
    alt = set(bpy.data.objects)
    box(0, 0, -.13, .34, .04, .26, dunkel, .02); box(0, -.023, -.11, .30, .006, .21, mat('#0d1a16', .2, emit=.1), .004)
    for i in range(8): box(-.115 + i * .033, -.028, -.10, .024, .003, .17 if i > 3 else .17 - .0 * i, mat('#3f9a4e' if i > 3 else '#d9b84a', emit=.9), 0)
    box(.128, -.028, -.09, .02, .003, .1, mat('#ff8a3a', emit=1.2), 0)
    e = leer('schirm', (0, 0, 0)); mais._an(e, alt | {e}); e.location = (-.80, -.92, Z + .92); e.rotation_euler = (0, 0, math.radians(180 - 32))
    tube([(-.98, -1.1, Z + .8), (-.86, -.98, Z + .82)], .016, dunkel)
    # Funkgeraet: Kasten, Spiralkabel, Handmikrofon am Haken
    alt = set(bpy.data.objects)
    box(0, 0, 0, .28, .20, .09, dunkel, .012); box(.03, -.102, .045, .10, .004, .03, mat('#ff9a3a', emit=2.4), 0); cyl(-.09, -.10, .045, .022, .025, chrom, rot=(90, 0, 0), bevel=.004); cyl(.115, -.10, .045, .013, .02, chrom, rot=(90, 0, 0), bevel=.003)
    for i in range(6): box(-.05 + i * .02, .0, .091, .01, .14, .002, grau, 0)
    box(-.21, -.06, -.06, .075, .045, .12, mat('#1c1e24', .5), .02); 
    for i in range(4): box(-.21, -.084, -.02 + i * .018, .045, .003, .006, grau, 0)
    tube([(-.21 + .018 * math.cos(i * .9) + (i / 90) * .13, -.07 + .018 * math.sin(i * .9), -.06 - .15 * math.sin(i / 90 * math.pi) - .0 * i) for i in range(91)], .0045, dunkel)
    e = leer('funk', (0, 0, 0)); mais._an(e, alt | {e}); e.location = (.50, -.92, Z + HOCH - .27); e.rotation_euler = (0, 0, math.radians(180))
    # links: Tuer mit Griff, Jacke am Haken, Papierkram, Foto mit Baerenbild
    cyl(B2 - .06, .55, Z + 1.48, .012, .05, chrom, rot=(0, 90, 0))
    jm = stoffmat('#6d5a3a', '#4c3f29'); V, F, n = [], [], 60                              # Arbeitsjacke am Haken: Tuch faellt in Falten, unten weiter als oben
    for r in range(15):
        v = r / 14
        for q in range(n):
            a = q / n * 6.283; w, d = .05 + .135 * min(1, v * 2.6) ** .7 + .02 * v, .035 + .045 * v; fa = 1 + (.05 + .20 * v) * math.sin(a * 7 + .6 * math.sin(v * 3)) + .06 * v * math.sin(a * 3 + 1)
            V.append((B2 - .12 + math.cos(a) * d * fa, .52 + math.sin(a) * w * fa + .015 * math.sin(v * 5), Z + 1.47 - v * .82 + .03 * v * math.sin(a * 2)))
        if r: F += [((r - 1) * n + q, (r - 1) * n + (q + 1) % n, r * n + (q + 1) % n, r * n + q) for q in range(n)]
    me = bpy.data.meshes.new('jacke'); me.from_pydata(V, [], F); me.materials.append(jm); me.polygons.foreach_set('use_smooth', [True] * len(F)); bl._link(bpy.data.objects.new('jacke', me))
    for q in (-1, 1): tube([(B2 - .15, .52 + q * .10, Z + 1.36), (B2 - .17, .52 + q * .175, Z + 1.15), (B2 - .165, .52 + q * .17, Z + .92), (B2 - .16, .52 + q * .15, Z + .80)], .038, jm)
    tube([(B2 - .17, .52, Z + 1.44), (B2 - .205, .525, Z + 1.1), (B2 - .215, .52, Z + .68)], .005, mat('#c9a24a', .4, .7))
    # Zeichnung an der Rueckwand: Kinderbild mit weissem Baer
    box(.52, HINTEN - .052, Z + .42, .26, .006, .2, mat('#f6efdc', .95), .002)
    for x, z, r in ((.52, .50, .045), (.52, .562, .03), (.497, .588, .011), (.543, .588, .011)): cyl(x, HINTEN - .056, Z + z, r, .003, mat('#bcd3ee', .9), rot=(90, 0, 0))
    box(.44, HINTEN - .057, Z + .435, .05, .003, .02, mat('#4fae5a', .9), 0); box(.60, HINTEN - .057, Z + .435, .05, .003, .02, mat('#4fae5a', .9), 0)
    for x in (.41, .63): cyl(x, HINTEN - .058, Z + .605, .008, .006, mat('#e8432f', .4), rot=(90, 0, 0))
    # Armaturenbrett und Lenksaeule
    box(0, -1.13, Z + .16, .62, .22, .36, dunkel, .05); o = box(0, -1.04, Z + .50, .52, .10, .17, dunkel, .04); o.rotation_euler = (math.radians(24), 0, 0)
    for x, c in ((-.14, '#ffd9a0'), (.0, '#ffd9a0'), (.14, '#ffd9a0')):
        o = cyl(0, 0, 0, .052, .012, mat(c, emit=.8)); o.location = (x, -.982, Z + .60); o.rotation_euler = (math.radians(-66), 0, 0)
        o = box(0, 0, 0, .006, .004, .04, mat('#c9402f', emit=.6), 0); o.location = (x + .008, -.973, Z + .606); o.rotation_euler = (math.radians(24), math.radians(30 + x * 200), 0)
    lenk = [tube([(0, -.98, Z + .30), (0, -.80, Z + .50), (0, -.515, Z + .775)], .032, dunkel)]
    alt = set(bpy.data.objects)
    tube([(.205 * math.cos(a / 40 * 6.283), .205 * math.sin(a / 40 * 6.283), 0) for a in range(40)], .016, kautschuk, cyclic=True); cyl(0, 0, -.02, .05, .035, dunkel, bevel=.01)
    for a in (90, 210, 330): tube([(0, 0, 0), (.2 * math.cos(math.radians(a)), .2 * math.sin(math.radians(a)), 0)], .011, chrom)
    e = leer('rad', (0, 0, 0)); neu_ = [o for o in set(bpy.data.objects) - alt if o is not e]; mais._an(e, alt | {e}); e.location = (0, -.50, Z + .80); e.rotation_euler = (math.radians(-24), 0, 0)
    # Kruemel, Halme und Staub auf Boden und Brett
    r2 = random.Random(3)
    for _ in range(140):
        x, y = r2.uniform(-1, 1), r2.uniform(-1.2, .7); o = box(0, 0, 0, r2.uniform(.004, .012), r2.uniform(.02, .09), .002, maismats()[1], 0); o.location = (x, y, Z + .012); o.rotation_euler = (0, 0, r2.uniform(0, 6.28))
    schollen_k = [ball(r2.uniform(-.5, .5), r2.uniform(-.95, -.2), Z + .008, r2.uniform(.008, .022), '#4a3222', lumpy=.4, sub=2) for _ in range(36)]
    return neu_ + lenk


def draussen(rnd, y0, y1, breite=14):
    """Mais um die Kabine: rechts der Bahn und vor dem Schneidwerk steht er, hinter der Maschine liegen Stoppeln."""
    erde = mais._erde()
    acker(-20, y0, 20, y1, .06, erde)
    H = [mais_mesh('k%d' % i, [(0, 0)], 240 + i, 11, True, 7) for i in range(12)]
    for j in range(-int(breite / .75), int(breite / .75)):
        x0 = j * .75 + .375; y = y0
        while y < y1:
            y += .17 * rnd.uniform(.8, 1.2)
            if (abs(x0) < 3.05 and y > -3.6) or (x0 > 3 and y > -3.6): continue
            x = x0 + rnd.uniform(-.035, .035); setz(rnd.choice(H), x, y, bz(x, y) - .02, (rnd.uniform(-.05, .05), rnd.uniform(-.05, .05), rnd.uniform(0, 6.28)), rnd.uniform(.9, 1.08))


def lampen_vorn(k=1.0):
    for x, z in ((-.86, 3.85), (-.5, 3.85), (.5, 3.85), (.86, 3.85), (-1.22, 1.9), (1.22, 1.9)):
        l = bpy.data.lights.new('s', 'SPOT'); l.energy, l.spot_size, l.spot_blend, l.shadow_soft_size, l.color = 900 * k, math.radians(95), .8, .1, rgb('#ffe6b4')[:3]
        o = bpy.data.objects.new('s', l); o.location = (x, VORN - .28, z); o.rotation_euler = Vector((x * .4, -1, -.30 if z > 3 else -.08)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)


if 'a' in ansicht:
    reset(31); mais.neu(); rnd = random.Random(9)
    draussen(rnd, -8, 10, 12)
    lenk = innen('a')
    # Korntank hinter der Rueckscheibe, Arbeitslicht auf den Mais neben der Kabine
    box(0, 2.0, Z - .3, 2.8, 2.0, 1.75, lack('#c8392a'), .1); box(0, .98, Z + .8, 1.9, .03, .7, mat('#24262f', .7), .02)
    for i in range(5): box(-.8 + i * .4, .955, Z + .84, .03, .03, .62, mat('#3b3f4a', .6), .005)
    for q in (-1, 1):
        l = bpy.data.lights.new('w', 'SPOT'); l.energy, l.spot_size, l.spot_blend, l.shadow_soft_size, l.color = 700, math.radians(110), .8, .1, rgb('#ffe2b0')[:3]
        o = bpy.data.objects.new('w', l); o.location = (q * 1.25, .2, Z + 1.7); o.rotation_euler = Vector((q, .25, -.55)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
    baeume(-40, 40, 36, 30, rnd); sterne()
    point(0, -.8, Z + HOCH - .22, 20, '#ffd9a0', .12); area(0, -1.1, Z + .72, .5, 5, '#ffcf90', (150, 0, 0)); area(-.5, -2.2, Z + 1.7, 1.6, 26, '#cfe2ff', (70, 0, -10))
    nacht(.42, .3)
    camera((.05, -1.27, Z + 1.24), (-.015, .55, Z + .74), 16)  # fast mittig: das Lenkrad steht im Bild genau vor dem Fahrer
    render('kabine', 'a', {'fahrer': (0, .02, Z), 'sitz': (0, .02, Z + .5), 'rad': (0, -.50, Z + .80), 'funk': (.5, -.92, Z + HOCH - .25)}, fg=lenk, samples=64 if FIN else 14, exposure=.5)

if 'b' in ansicht:
    reset(32); mais.neu(); rnd = random.Random(10)
    draussen(rnd, -26, 3, 14)
    innen('b')
    M_ = Maschine(0); M_.stell(0, -1.3, .8)                                      # nur das Schneidwerk zeigen, die Kabine ist hier eigens gebaut
    for o in list(bpy.data.objects):
        if o.parent is M_.wurzel and o.type != 'EMPTY' and (o.type != 'MESH' or o.location.y > 1.05 or o.location.z > 1.4): bpy.data.objects.remove(o)
    for o in list(bpy.data.objects):
        if o.name.startswith('rad') and o.type == 'EMPTY' and o.parent is M_.wurzel:
            for c in list(o.children): bpy.data.objects.remove(c)
    lampen_vorn(1.3); sterne(); baeume(-40, 40, -34, 34, rnd)
    for o in bpy.data.objects:
        if o.name.startswith('sterne'): o.rotation_euler = (0, 0, math.pi)
    point(0, -.35, Z + HOCH - .30, 4, '#ffd9a0', .12); area(0, -.7, Z + .9, .4, 3, '#ffcf90', (0, 0, 0))
    nacht(.42, .3)
    camera((.46, .52, Z + 1.36), (-.04, -3.6, Z + .24), 18)
    render('kabine', 'b', {'fahrer': (0, .02, Z), 'sitz': (0, .02, Z + .5), 'rad': (0, -.50, Z + .80), 'gasse': (0, -7.5, 0)}, samples=64 if FIN else 14, exposure=.42)
