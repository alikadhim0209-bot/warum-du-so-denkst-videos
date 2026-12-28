"""Folge 16, Baumodul (keine eigene Kulisse): die Kellertreppe, gleich fuer e16_haus und e16_keller. Masse aus ep16-stufen/REGIE.md.
Schwelle der Kellertuer (0, 0, 0), Blick hinunter +y, x -.55...55. Zehn Setzstufen je .22 hoch, .27 tief; Stufe k auf z -.22 k, Mitte y (k - .5) .27; Stufe 10 = Kellerboden ab y 2.43, z -2.2.
kellertreppe(...) baut Stufen, Kreidezahlen, Gelaender (links beim Hinuntergehen, x -.5), Schacht mit schraeger Decke. Ueber der Decke des Kellers (z -.15) ist der Schacht zu, darunter nur bis y 1.2, dann offen zum Raum."""
from e11_bhilfe import *

KH, KT, KB, KZ = .22, .27, .55, -2.2                                # Steigung, Auftritt, halbe Breite, Kellerboden
KREIDE = '#fdf6e6'


def ky(k):
    """Vorderkante (Setzstufe) der Stufe k."""
    return (k - 1) * KT


def zahl(k, x, y, z, s=.13, rot=(90, 0, 0), m=None):
    """Kreidezahl, Schrift duenn vor der Flaeche, leicht schief."""
    o = text(str(k), x, y, z, s, m or mat(KREIDE, .95, emit=.35, noise=.2, noise_scale=40), rot, .0008, 'Kalam-Bold.ttf' if os.path.exists(os.path.join(ROOT, 'fonts', 'Kalam-Bold.ttf')) else 'LilitaOne.ttf')
    return o


FOTOS = [(.42, .95), (.86, .56), (1.31, .19), (1.77, .10)]              # (y, z) Mitte der vier Familienfotos an der rechten Schachtwand (x .58): Fahrrad, Schultag, Dreirad, Baby


def fotos(nur=(0, 1, 2, 3)):
    ra = mat('#8a5a33', .5, wood=True)
    for i, (y, z) in enumerate(FOTOS):
        if i not in nur:
            continue
        b, h, x = .30, .25, KB + .03 - .028
        kiste(KB + .015, y, z - h / 2 - .022, .025, b + .044, h + .044, ra, .004)
        me = bpy.data.meshes.new('foto'); me.from_pydata([(x, y + b / 2, z - h / 2), (x, y - b / 2, z - h / 2), (x, y - b / 2, z + h / 2), (x, y + b / 2, z + h / 2)], [], [(0, 1, 2, 3)])
        uv = me.uv_layers.new()
        for j, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
            uv.data[j].uv = q
        m = bpy.data.materials.new('foto%d' % i); m.use_nodes = True; nt = m.node_tree; b_ = nt.nodes['Principled BSDF']; t = nt.nodes.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(os.path.join(ROOT, 'sets', 'e16_foto%d.jpg' % (i + 1)), check_existing=True)
        nt.links.new(t.outputs['Color'], b_.inputs['Base Color']); nt.links.new(t.outputs['Color'], b_.inputs['Emission Color']); b_.inputs['Emission Strength'].default_value = .22; b_.inputs['Roughness'].default_value = .35
        me.materials.append(m); bpy.context.scene.collection.objects.link(bpy.data.objects.new('foto', me))


def kellertreppe(zahlen=True, gelaender=True, schacht=True, soffit=True, bis=10, bilder=True):
    if bilder:
        fotos() if bilder is True else fotos(bilder)
    st, st2 = mat('#a9713c', .6, wood=True), mat('#b9ab98', .85, noise=.2, noise_scale=9)
    for k in range(1, bis):
        y0, z = ky(k), -KH * k
        kiste(0, y0 + KT / 2 - .003, z - .24, 2 * KB, KT, .2, st2, 0)
        box(0, y0 + KT / 2 + .012, z - .04, 2 * KB, KT + .035, .04, st, .012)       # Trittbrett, Nase nach unten hin
    # Stirnseiten: man sieht sie von unten, Zahl k steht direkt UEBER Stufe k
    for k in range(1, bis + 1):
        z = -KH * k
        kiste(0, ky(k) - .004, z - .03, 2 * KB, .012, KH - .01, mat('#c9bba6', .85, noise=.15, noise_scale=8), 0)
        if zahlen:
            zahl(k, .0, ky(k) + .0045, z + .035, .15, (90, 0, 180))
    # Holzwange beidseitig
    for s in (-1, 1):
        prism([(0, -.02), (.0, -.42), (2.43, -2.2), (2.43, -2.03), (2.36, -1.98)], .03, mat('#8a5a34', .6, wood=True), (s * (KB + .012), 0, 0), (0, 0, 90))
    if schacht:
        w = mat('#e6cfa8', .92, noise=.08, noise_scale=1.6)
        for s in (-1, 1):
            x = s * (KB + .08)
            prism([(.1, KZ), (1.2, KZ), (1.2, -.15), (2.5, -.15), (.1, 2.2)], .1, w, (x, 0, 0), (0, 0, 90))
            kiste(x, .05, -.9, .1, .12, .9, w, 0)                                # Spalt zwischen Schwelle und Schachtwand
    if soffit:
        a = [(.1, 2.12), (2.5, -.14)]
        prism([a[0], a[1], (2.5, .0), (.1, 2.3)], 2 * KB + .3, mat('#efdcb8', .92, noise=.06), (0, 0, 0), (0, 0, 90))
    if gelaender:
        rw, ei = mat('#a5602c', .4, wood=True), mat('#3a3f55', .45, .5)
        x = -KB + .05
        z = lambda y: -y * KH / KT
        tube([(x, .12, z(.12) + .84), (x, 2.38, z(2.38) + .84 + .0), (x, 2.5, KZ + .92)], .026, rw)
        for k in range(1, bis, 2):
            y = ky(k) + KT / 2
            cyl(x, y, -KH * k, .014, .84 + z(y) + KH * k, ei, seg=12)
        box(x, 2.5, KZ, .09, .09, .96, rw, .015); ball(x, 2.5, KZ + 1.01, .055, rw, sub=3)
