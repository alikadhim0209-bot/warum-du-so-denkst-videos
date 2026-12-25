"""Set 'cafe': small corner cafe 'Morgenrot', wooden floor, bentwood chairs, counter with espresso machine, big street windows.
build(variant='tag'|'abend') -> dict(col, marks, cams, exposure, lights, materials);  light_actor(target, heading, cam, variant) -> [lights]
Room x -3.9..4.6, y -3.3 (street front) .. 5.0 (back wall), ceiling 3.1.  Table 1 stands at the origin.  Street seen through the windows: panorama of world.py."""
from setkit import *
TX = os.path.join(ASSETS, 'cafe', 'tex'); X0, X1, Y0, Y1, H = -3.9, 4.6, -3.3, 5.0, 3.1
FRONT = [(.55, 3.35, .52, 2.62), (3.95, 6.15, .52, 2.62), (6.72, 7.72, .0, 2.62)]          # openings along x from X0: window, window, door (u0,u1,v0,v1)
LEFT_ = [(.75, 2.2, .80, 2.55), (3.55, 5.15, .80, 2.55)]                                     # openings along y from Y0
MARKS = dict(tisch1_a=(-.71, 0, .465, 90, 'sit'), tisch1_b=(.71, 0, .465, -90, 'sit'), tisch2=(1.98, 1.98, .465, 0, 'sit'), steht=(.02, .82, 0, 0, 'stand'), theke=(.62, 3.96, 0, 0, 'stand'), tuer=(3.2, -2.35, 0, 180, 'stand'))
CAMS = dict(totale=((.70, -3.12, 1.50), (.02, 1.2, 1.00), 24, 4.0), totale_eck=((3.9, -2.9, 1.75), (-.6, 1.6, 1.05), 24, 4.0), tisch1_zwei=((.0, -2.75, 1.32), (0, .0, 1.02), 31, 3.2),
    tisch1_a=((1.10, -1.15, 1.30), (-.68, 0, 1.17), 50, 2.4), tisch1_b=((-1.10, -1.15, 1.30), (.68, 0, 1.17), 50, 2.4), ueber_b=((1.55, -.42, 1.42), (-.68, 0, 1.15), 42, 2.6), ueber_a=((-1.55, -.42, 1.42), (.68, 0, 1.15), 42, 2.6),
    tisch2=((1.25, -.55, 1.30), (1.98, 1.98, 1.15), 45, 2.6), steht=((.25, -2.1, 1.36), (.02, .82, 1.38), 42, 2.8), theke=((.05, .95, 1.50), (.62, 3.96, 1.42), 42, 2.8), tuer=((2.35, .75, 1.50), (3.2, -2.35, 1.40), 42, 2.8))

def images():
    """text and picture textures (PIL), written once to assets/cafe/tex"""
    from PIL import Image, ImageDraw, ImageFilter
    os.makedirs(TX, exist_ok=True); p = lambda n: os.path.join(TX, n); rng = np.random.default_rng(5)
    def chalk(im, k=.35):
        a = np.asarray(im).astype('f4'); g = world.fbm(a.shape[:2], 5, rng, 3); g = np.clip((g-.30)/.25, 0, 1)[..., None]; base = np.array([34, 37, 36])*(.8+.5*world.fbm(a.shape[:2], 260, rng, 5))[..., None]+18*np.clip(world.fbm(a.shape[:2], 90, rng, 5)-.48, 0, 1)[..., None]*4; m = a.max(-1, keepdims=True)/255; return Image.fromarray(np.clip(base*(1-m*g)+a*g*m*.95, 0, 255).astype('u1'))
    def rows(d, items, x0, x1, y, dy, f, col=(236, 232, 220)):
        for a, b in items:
            d.text((x0, y), a, font=f, fill=col); w = d.textlength(b, font=f); d.text((x1-w, y), b, font=f, fill=col); u, v = x0+d.textlength(a, font=f)+14, x1-w-12
            for q in np.arange(u, v, 14): d.ellipse((q, y+f.size*.78, q+3, y+f.size*.78+3), fill=tuple(int(c*.7) for c in col))
            y += dy
        return y
    if not os.path.exists(p('tafel1.jpg')):
        im = Image.new('RGB', (900, 1200)); d = ImageDraw.Draw(im); d.text((450, 80), 'Kaffee', font=font(110, bold=True, italic=True), fill=(240, 214, 150), anchor='mm'); d.line((250, 150, 650, 146), fill=(230, 226, 214), width=4)
        y = rows(d, [('Espresso', '2,40'), ('Kaffee Crema', '2,90'), ('Cappuccino', '3,40'), ('Milchkaffee', '3,80'), ('Latte Macchiato', '3,90'), ('Heiße Schokolade', '3,90')], 90, 810, 195, 74, font(52)); d.text((450, y+75), 'Tee & Limo', font=font(88, bold=True, italic=True), fill=(178, 214, 190), anchor='mm')
        rows(d, [('Kännchen Tee', '4,20'), ('Ingwer-Minze', '3,70'), ('Rhabarberschorle', '3,60'), ('Hauslimonade', '4,30')], 90, 810, y+145, 74, font(52)); chalk(im).save(p('tafel1.jpg'), quality=90)
        im = Image.new('RGB', (900, 1200)); d = ImageDraw.Draw(im); d.text((450, 85), 'Heute', font=font(120, bold=True, italic=True), fill=(240, 176, 140), anchor='mm'); d.line((300, 158, 600, 160), fill=(230, 226, 214), width=4)
        y = rows(d, [('Kürbissuppe mit Brot', '6,90'), ('Quiche, kleiner Salat', '8,50'), ('Käsespätzle', '9,80'), ('Flammkuchen', '9,20')], 80, 820, 205, 82, font(50)); d.text((450, y+75), 'Kuchen', font=font(92, bold=True, italic=True), fill=(240, 214, 150), anchor='mm')
        rows(d, [('Apfelkuchen', '3,80'), ('Käsekuchen', '3,90'), ('Schwarzwälder Kirsch', '4,40'), ('Zimtschnecke', '2,90')], 80, 820, y+145, 78, font(50)); chalk(im).save(p('tafel2.jpg'), quality=90)
        im = Image.new('RGB', (560, 800), (241, 233, 214)); d = ImageDraw.Draw(im); d.rectangle((22, 22, 538, 778), outline=(92, 58, 40), width=3); d.rectangle((32, 32, 528, 768), outline=(92, 58, 40), width=1); d.text((280, 110), 'Café Morgenrot', font=font(58, bold=True, italic=True), fill=(110, 38, 30), anchor='mm'); d.text((280, 165), 'Karte', font=font(34, italic=True), fill=(80, 60, 48), anchor='mm')
        rows(d, [('Frühstück klein', '7,50'), ('Frühstück groß', '11,90'), ('Rührei mit Brot', '6,80'), ('Tagessuppe', '6,90'), ('Quiche mit Salat', '8,50'), ('Käsespätzle', '9,80'), ('Kuchen vom Blech', '3,60'), ('Cappuccino', '3,40'), ('Hauslimonade', '4,30')], 64, 496, 235, 54, font(29), (70, 50, 40)); im.save(p('karte.jpg'), quality=90)
        for n, t1, t2, bg, fg in (('geoeffnet', 'Geöffnet', 'Bitte eintreten', (58, 78, 66), (240, 232, 210)), ('wc', 'WC', '', (240, 236, 226), (60, 50, 44))):
            im = Image.new('RGB', (600, 300), bg); d = ImageDraw.Draw(im); d.rectangle((14, 14, 586, 286), outline=fg, width=4); d.text((300, 125 if t2 else 150), t1, font=font(110, bold=True, italic=bool(t2)), fill=fg, anchor='mm'); d.text((300, 220), t2, font=font(44, italic=True), fill=fg, anchor='mm'); im.save(p(n+'.jpg'), quality=90)
        im = Image.new('RGB', (400, 200), (0, 122, 74)); d = ImageDraw.Draw(im); w = (240, 250, 244); d.rectangle((250, 30, 340, 170), outline=w, width=10); d.ellipse((150, 28, 180, 58), fill=w); d.line((160, 62, 140, 112), fill=w, width=20); d.line((142, 110, 172, 138, 160, 172), fill=w, width=12); d.line((140, 112, 112, 138, 84, 140), fill=w, width=12); d.line((160, 72, 192, 92, 214, 84), fill=w, width=9); d.line((154, 72, 122, 78, 108, 100), fill=w, width=9); d.polygon([(30, 100), (62, 74), (62, 126)], fill=w); im.save(p('notausgang.png'))
        im = Image.new('RGB', (640, 420), (28, 34, 40)); d = ImageDraw.Draw(im); cols = [(196, 120, 60), (120, 148, 92), (86, 124, 152), (168, 84, 74), (190, 164, 90), (120, 100, 140)]
        for i, t in enumerate(('Espresso', 'Crema', 'Cappuccino', 'Milchkaffee', 'Tee', 'Schokolade', 'Kuchen', 'Suppe', 'Quiche', 'Limo', 'Wasser', 'Brot')): x, y = 14+(i % 4)*102, 14+(i//4)*96; d.rounded_rectangle((x, y, x+94, y+88), 8, fill=cols[i % 6]); d.text((x+47, y+44), t, font=font(17, 'Carlito', True), fill=(255, 255, 255), anchor='mm')
        d.rectangle((428, 14, 626, 406), fill=(245, 245, 242)); d.text((440, 24), 'Tisch 1', font=font(26, 'Carlito', True), fill=(30, 30, 30)); d.text((440, 70), '2 Cappuccino', font=font(20, 'Carlito'), fill=(60, 60, 60)); d.text((440, 98), '1 Käsekuchen', font=font(20, 'Carlito'), fill=(60, 60, 60)); d.text((440, 350), '10,70 €', font=font(38, 'Carlito', True), fill=(30, 30, 30)); d.rounded_rectangle((14, 310, 414, 404), 8, fill=(60, 130, 84)); d.text((214, 357), 'Bezahlen', font=font(34, 'Carlito', True), fill=(255, 255, 255), anchor='mm'); im.save(p('kasse.png'))
        im = Image.new('RGBA', (1200, 420), (0, 0, 0, 0)); d = ImageDraw.Draw(im); g = (226, 192, 120, 255); d.text((600, 160), 'Café Morgenrot', font=font(170, bold=True, italic=True), fill=g, anchor='mm'); d.text((600, 330), 'Kaffee  ·  Kuchen  ·  Mittagstisch', font=font(64), fill=g, anchor='mm'); im.transpose(Image.FLIP_LEFT_RIGHT).save(p('fenster.png'))
        def poster(n, bg, draw, size=(600, 840)):
            im = Image.new('RGB', size, bg); draw(im, ImageDraw.Draw(im)); a = np.asarray(im).astype('f4'); a *= (.90+.18*world.fbm(a.shape[:2], 200, rng, 6))[..., None]; Image.fromarray(np.clip(a+rng.normal(size=a.shape[:2])[..., None]*4, 0, 255).astype('u1')).save(p(n), quality=88)
        def p1(im, d):   # coffee pot
            d.ellipse((120, 150, 480, 510), fill=(214, 128, 62)); d.polygon([(220, 300), (380, 300), (420, 620), (180, 620)], fill=(44, 52, 58)); d.polygon([(230, 300), (370, 300), (340, 230), (260, 230)], fill=(60, 70, 76)); d.ellipse((288, 200, 312, 226), fill=(44, 52, 58)); d.arc((370, 330, 500, 540), -90, 90, fill=(44, 52, 58), width=24); d.polygon([(222, 310), (150, 330), (212, 380)], fill=(44, 52, 58)); d.text((300, 740), 'Kaffeezeit', font=font(92, bold=True, italic=True), fill=(90, 44, 30), anchor='mm')
        def p2(im, d):   # botanical print
            for s in (-1, 1):
                for i in range(7): y = 620-i*66; x = 300; pts = spline([(x, y, 0), (x+s*70, y-60, 0), (x+s*(150-i*12), y-70, 0)], 20)[:, :2]; w = 26*np.sin(np.linspace(0, np.pi, 20))**.8; d.polygon([tuple(q+[0, a]) for q, a in zip(pts, w)]+[tuple(q-[0, a]) for q, a in zip(pts[::-1], w[::-1])], fill=(74+i*7, 104+i*5, 70)); d.line([tuple(q) for q in pts], fill=(48, 72, 46), width=2)
            d.line((300, 690, 300, 170), fill=(70, 84, 52), width=6); d.ellipse((262, 110, 338, 190), fill=(188, 72, 52)); d.ellipse((280, 126, 320, 168), fill=(228, 160, 80)); d.text((300, 770), 'Kornfeld-Aster', font=font(38, italic=True), fill=(80, 70, 56), anchor='mm')
        def p3(im, d):   # hills
            for i in range(6): y = 300+i*85; x = np.linspace(0, 840, 60); q = y+40*np.sin(x*.008*(1+.3*i)+i*2)+18*np.sin(x*.02+i); d.polygon([*zip(x, q), (840, 600), (0, 600)], fill=(int(176-i*24), int(170-i*20), int(150-i*16)))
            d.ellipse((560, 110, 660, 210), fill=(226, 150, 96))
        poster('bild1.jpg', (238, 224, 194), p1); poster('bild2.jpg', (234, 228, 210), p2); poster('bild3.jpg', (222, 208, 184), p3, (840, 600))
        a = np.zeros((900, 1350, 3), 'f4')+np.array([112, 44, 38]); yy, xx = np.mgrid[:900, :1350]; e = np.minimum(np.minimum(xx, 1349-xx), np.minimum(yy, 899-yy)); D_ = np.abs(xx-675)/560+np.abs(yy-450)/350                  # worn oriental style rug
        for lo, hi, c in ((0, 14, (46, 38, 44)), (14, 26, (196, 170, 128)), (26, 120, (44, 54, 74)), (120, 132, (196, 170, 128)), (132, 142, (46, 38, 44))): a[(e >= lo) & (e < hi)] = c
        br = (e >= 40) & (e < 106); r_ = np.hypot((xx % 66)-33, (yy % 66)-33); a[br & (r_ < 22)] = (150, 60, 48); a[br & (r_ < 14)] = (206, 180, 136); a[br & (r_ < 6)] = (44, 54, 74)
        f_ = e >= 142; q_ = np.abs(((xx+yy) % 90)-45)+np.abs(((xx-yy) % 90)-45); a[f_ & (D_ >= .92) & (q_ < 16)] = (196, 160, 110); a[f_ & (D_ < .92)] = (190, 160, 118); a[f_ & (D_ < .87)] = (44, 54, 74); a[f_ & (D_ < .87) & (q_ < 20)] = (166, 78, 58); a[f_ & (D_ < .52)] = (196, 166, 122); a[f_ & (D_ < .48)] = (118, 46, 40); a[f_ & (D_ < .48) & (q_ < 22)] = (200, 176, 134); a[f_ & (D_ < .14)] = (44, 54, 74)
        wn = np.clip((world.fbm(a.shape[:2], 260, rng, 6)-.42)*3, 0, 1)[..., None]; a = a*.62+np.array([112, 88, 70])*.38; a = a*(1-.6*wn)+np.array([134, 112, 90])*.6*wn; a *= .62; a *= (.8+.4*world.fbm(a.shape[:2], 7, rng, 3))[..., None]*(1+.10*np.sin(yy*2.1))[..., None]; Image.fromarray(np.clip(a, 0, 255).astype('u1')).resize((1013, 675)).save(p('teppich.jpg'), quality=88)
        im = Image.new('RGB', (520, 740), (222, 217, 204)); d = ImageDraw.Draw(im); d.text((260, 60), 'Der Marktplatz', font=font(62, bold=True), fill=(30, 30, 30), anchor='mm'); d.line((30, 100, 490, 100), fill=(40, 40, 40), width=2); d.text((30, 116), 'Neue Bänke für die Altstadt', font=font(33, bold=True), fill=(30, 30, 30)); d.rectangle((30, 170, 330, 370), fill=(150, 146, 138)); d.rectangle((30, 290, 330, 370), fill=(104, 100, 94))
        for x, y0 in ((30, 390), (190, 390), (350, 170)):
            for y in range(y0, 710, 13): d.line((x, y, x+(138 if rng.random() > .12 else 70), y), fill=(110, 107, 100), width=4)
        im.save(p('zeitung.jpg'), quality=88)
    if not os.path.exists(p('etiketten.jpg')): label_sheet(p('etiketten.jpg'))
    return p

def materials(day):
    M = world.make_materials('day' if day else 'dusk'); p = images()
    M['clear'] = clear('clear'); M['clear_amber'] = clear('clear_amber', (.95, .72, .42)); M['pane'] = clear('pane', (.95, .97, .96), .01, 1.25); M['green_glass'] = clear('green_glass', (.18, .34, .16)); M['brown_glass'] = clear('brown_glass', (.34, .16, .05)); M['blue_glass'] = clear('blue_glass', (.35, .55, .62)); M['water'] = clear('water', (.93, .96, .97), .01, .5)
    M['foam'] = plain('foam', srgb('#c79a6b'), .55, .5); M['steel'] = metal('steel', srgb('#c9c9c6'), .16); M['inox'] = metal('inox', srgb('#b4b5b3'), .24, brushed=.6); M['chrome'] = metal('chrome2', srgb('#dadada'), .07); M['wax'] = plain('wax', srgb('#e9dfc8'), .5); M['sugar'] = plain('sugar', srgb('#efece4'), .8, .1); M['flame'] = world_emit('flame', kelvin(2000), 26 if not day else 14)
    M['stem'] = plain('stem', srgb('#4e6b35'), .5); M['leaf'] = plain('leaf', srgb('#4a6a34'), .5); M['pollen'] = plain('pollen', srgb('#d6a32c'), .7)
    M['petal_w'] = plain('petal_w', srgb('#ece6dc'), .6); M['petal_r'] = plain('petal_r', srgb('#b8474a'), .6); M['petal_b'] = plain('petal_b', srgb('#7d86b8'), .6)
    M['floor'] = planks('dielen', srgb('#7c5a41'), .125, 1.5, .36); M['oak'] = wood('eiche', srgb('#a67c52'), 1.8, .36, coat=.15); M['oak_dark'] = wood('nussbaum', srgb('#6b4128'), 1.7, .34, coat=.2, wear=.5); M['bent'] = wood('bugholz', srgb('#5b3019'), 2.2, .27, coat=.4, wear=.55); M['cane'] = wood('sitz', srgb('#8f5f36'), 3, .34, wear=.6); M['beam'] = wood('balken', srgb('#5a3f2b'), 1.0, .62, contrast=1.2)
    M['panel'] = lacquer('panel', srgb('#52655a'), .38, .2); M['frame'] = lacquer('frame', srgb('#e2dccd'), .34, .2); M['counter'] = lacquer('counter', srgb('#34504c'), .33, .25); M['etik'] = picture('etik', p('etiketten.jpg'), .55); M['chair_g'] = M['paint']('chair_g', srgb('#7e9384'), chips=.6, rough=.42); M['chair_c'] = M['paint']('chair_c', srgb('#d8cdb4'), chips=.6, rough=.42)
    M['wall'] = plaster('wand', srgb('#e2d6bd')); M['ceil'] = plaster('decke', srgb('#ebe4d6'), .2); M['brickw'] = brick('ziegel', (.80, .80, .78)); M['tile'] = tiles('fliesen', srgb('#e6e1d2')); M['tile_g'] = tiles('fliesen_g', srgb('#5e7f74'))
    M['shade'] = plain('shade', srgb('#23382f'), .22, .05); M['shade_in'] = plain('shade_in', srgb('#efe9da'), .4, .1); M['bulbw'] = world_emit('bulbw', wb(2700, 4600), 16 if day else 34); M['strip'] = world_emit('strip', wb(2900, 4600), 6 if day else 9)
    M['radi'] = plain('radi', srgb('#e6e2d6'), .32, .15); M['linen'] = fabric('leinen', srgb('#e8dfcb')); M['cush_r'] = fabric('kissen_r', srgb('#9a4438')); M['cush_o'] = fabric('kissen_o', srgb('#c89a4a')); M['cush_b'] = fabric('kissen_b', srgb('#5d7482')); M['cush_s'] = fabric('kissen_s', srgb('#d9ccb0'), srgb('#8c4a3c'), stripe=.045); M['coat1'] = fabric('mantel1', srgb('#3a4452'), scale=4); M['coat2'] = fabric('mantel2', srgb('#8a5a3a'), scale=4); M['towel'] = fabric('tuch', srgb('#e4ded0'), srgb('#6d8aa0'), stripe=.05)
    M['black'] = plain('schwarz', srgb('#1a1a1b'), .35, .2); M['white'] = plain('weiss', srgb('#e9e6de'), .3, .12); M['goods'] = plain('ware', srgb('#ffffff'), .5, .15); M['beans'] = plain('bohnen', srgb('#3a2013'), .4, .6); M['cakec'] = plain('teig', srgb('#ffffff'), .75, .35); M['glaze'] = plain('glasur', srgb('#3a1d10'), .18, .2); M['kitchen'] = plain('kueche', srgb('#d8d4c8'), .5)
    for k, f, r in (('tafel1', 'tafel1.jpg', .7), ('tafel2', 'tafel2.jpg', .7), ('karte', 'karte.jpg', .45), ('geoeffnet', 'geoeffnet.jpg', .4), ('wc', 'wc.jpg', .4), ('bild1', 'bild1.jpg', .35), ('bild2', 'bild2.jpg', .35), ('bild3', 'bild3.jpg', .35), ('zeitung', 'zeitung.jpg', .85), ('teppich', 'teppich.jpg', .95)): M[k] = picture(k, p(f), r)
    M['exit'] = picture('exit', p('notausgang.png'), .3, .55); M['screen'] = picture('screen', p('kasse.png'), .15, 1.1); M['fenster'] = cutout('fenster', p('fenster.png'), .3); return M

# ------------------------------------------------------------------ equipment (origin on the worktop, front to -Y)
def espresso(b, M, day=True):
    """two group espresso machine"""
    I, C, K = M['inox'], M['chrome'], M['black']; W = .74
    for x in (-.30, .30):
        for y in (-.17, .19): b.lathe([(.001, 0), (.022, 0), (.022, .035), (.016, .045), (.001, .045)], (x, y, 0), K, 14)
    b.box((0, .0, .085), (W, .50, .085), I, bevel=.012); b.box((0, .13, .27), (W, .24, .30), I, bevel=.012); b.box((0, .02, .425), (W+.02, .46, .07), I, bevel=.016); b.box((0, -.205, .425), (W-.06, .012, .045), K, bevel=.004)
    for s in (-1, 1): b.box((s*(W/2+.004), .02, .25), (.016, .47, .40), M['shade'], bevel=.008)
    b.box((0, -.10, .130), (W-.06, .28, .010), K, bevel=.002)
    for i in range(24): b.box((-W/2+.05+i*(W-.10)/23, -.10, .137), (.007, .27, .006), C, bevel=.002)
    for x in (-.17, .17):
        b.lathe([(.001, 0), (.037, 0), (.040, .008), (.040, .045), (.034, .055), (.034, .07), (.001, .07)], (x, -.115, .325), C, 28); b.lathe([(.030, -.028), (.034, -.026), (.035, .0), (.001, .0)], (x, -.115, .325), C, 24); b.lathe([(.001, -.027), (.031, -.027)], (x, -.115, .325), C, 20)
        b.tube(spline([(x, -.14, .312), (x+.005, -.19, .312), (x+.008, -.225, .305)], 8), .008, C, 8); b.tube(spline([(x+.008, -.225, .305), (x+.011, -.29, .294), (x+.014, -.345, .286)], 10), [.010, .013, .0145, .015, .0145, .0135, .013, .0135, .014, .010], K, 10); b.tube(spline([(x, -.115, .297), (x-.004, -.118, .285), (x-.014, -.12, .272)], 6), .006, C, 7); b.tube(spline([(x, -.115, .297), (x+.004, -.118, .285), (x+.014, -.12, .272)], 6), .006, C, 7)
        for j in range(4): b.lathe([(.001, .006), (.009, .005), (.0095, 0)], (x-.045+.03*j, -.2115, .425), C, 12, 1)
        cup(b, M, (x, -.12, .141), rot=1.0, full=False, spoon=False, s=.82)
    for x in (-.335, .335): b.tube(spline([(x, -.16, .40), (x, -.22, .385), (x*1.02, -.245, .33), (x*1.05, -.262, .18)], 16), .0055, C, 8); b.lathe([(.001, -.02), (.019, -.018), (.022, .0), (.019, .018), (.001, .02)], (x, -.225, .425), K, 14, 1)
    for x, mt in ((-.02, M['white']), (.045, M['white'])): b.lathe([(.001, .010), (.021, .010), (.024, .004), (.024, -.01)], (x, -.212, .425), C, 20, 1)
    r = np.linspace(0, 1, 5)
    for z, x0 in ((.485, 0),): b.tube([(-W/2+.01, -.20, z+.02), (W/2-.01, -.20, z+.02), (W/2-.01, .23, z+.02), (-W/2+.01, .23, z+.02), (-W/2+.01, -.20, z+.02)], .005, C, 7); [b.tube([(x, y, .455), (x, y, z+.02)], .004, C, 6) for x in (-W/2+.01, 0, W/2-.01) for y in (-.20, .23)]
    rng = np.random.default_rng(3)
    for ix in range(8):
        for iy in range(4):
            if rng.random() < .1: continue
            x, y = -.315+ix*.09+rng.normal()*.003, -.145+iy*.10+rng.normal()*.003; k = rng.integers(1, 3)
            for j in range(k): z = .463+j*.045; b.lathe([(.041, .001), (.0425, .004), (.036, .036), (.022, .054), (.020, .058), (.001, .058)], (x, y, z), M['china'], 18)
def grinder(b, M):
    I, K = M['inox'], M['black']; b.box((0, 0, .02), (.17, .26, .04), K, bevel=.012); b.box((0, .04, .19), (.13, .15, .32), M['shade'], bevel=.03); b.lathe([(.05, 0), (.062, .02), (.085, .13), (.088, .20), (.084, .205)], (0, .04, .35), M['clear'], 24); b.lathe([(.001, .01), (.05, .01), (.062, .03), (.078, .10), (.05, .125), (.001, .13)], (0, .04, .35), M['beans'], 20); b.lathe([(.089, .200), (.086, .215), (.001, .222)], (0, .04, .35), K, 24)
    b.lathe([(.001, 0), (.045, 0), (.047, .09), (.044, .095)], (0, -.085, .15), M['clear'], 22); b.box((0, -.06, .255), (.08, .10, .02), K, bevel=.006); b.tube([(-.03, -.09, .135), (-.03, -.15, .135)], .004, I, 6); b.tube([(.03, -.09, .135), (.03, -.15, .135)], .004, I, 6)
def cake_round(b, M, c, kind, rng, r=.13, h=.055, cut=2):
    """cake on a plate with slices missing"""
    c = np.array(c, float); b.lathe([(.001, .004), (r*.7, .003), (r*1.15, .012), (r*1.17, .014), (r*.7, .008), (.001, .008)], c, M['china'], 40); a0 = rng.random()*6; n = 12; col = dict(kaese=('#e3bd74', '#b9762f', '#d9a24e'), kirsch=('#3a1c12', '#efe6d8', '#efe6d8'), apfel=('#d9a662', '#a8642a', '#c98a40'), schoko=('#4a2616', '#2a120a', '#2a120a'))[kind]
    q = lambda R, t, z: c+[R*math.cos(t), R*math.sin(t), z]
    for i in range(cut, n):
        t = np.linspace(a0+i*2*np.pi/n+.006, a0+(i+1)*2*np.pi/n-.006, 5); g = lambda h_, k=1.0: np.array(srgb(h_)[:3])*k*rng.uniform(.93, 1.05); z0, z1 = .009, .009+h; lay = [(z0, z0+h*.16, col[1]), (z0+h*.16, z0+h*.86, col[0]), (z0+h*.86, z1, col[2])]
        if kind == 'kirsch': lay = [(z0, z0+h*.28, col[0]), (z0+h*.28, z0+h*.42, col[1]), (z0+h*.42, z0+h*.66, col[0]), (z0+h*.66, z0+h*.78, col[1]), (z0+h*.78, z1, col[1])]
        for za, zb, hh in lay:
            gg = g(hh); b.grid(np.array([[q(r, u, z) for z in (za, zb)] for u in t]), M['cakec'], glow=np.broadcast_to(gg, (5, 2, 3)))
            if i == cut: b.quad([q(0, t[0], za), q(r, t[0], za), q(r, t[0], zb), q(0, t[0], zb)], M['cakec'], glow=gg)
            if i == n-1: b.quad([q(r, t[-1], za), q(0, t[-1], za), q(0, t[-1], zb), q(r, t[-1], zb)], M['cakec'], glow=gg)
        rr = np.linspace(0, r, 5); hz = .004*np.sin(np.linspace(0, 1, 5)*np.pi); b.grid(np.array([[q(s, u, z1+e) for u in t] for s, e in zip(rr, hz)]), M['cakec'] if kind != 'schoko' else M['glaze'], glow=np.broadcast_to(g(col[2]), (5, 5, 3)))
        tm = t[2]
        if kind == 'kirsch': b.lathe([(.017, 0), (.016, .008), (.009, .016), (.001, .02)], q(r*.78, tm, z1), M['petal_w'], 10); b.lathe([(.001, -.009), (.007, -.006), (.009, 0), (.007, .006), (.001, .009)], q(r*.78, tm, z1+.024), M['petal_r'], 10)
        if kind == 'apfel':
            for s in (.35, .6, .85): b.box(q(r*s, tm+rng.normal()*.05, z1+.004), (.03, .012, .006), M['cakec'], Rz(tm+1.57+rng.normal()*.2) @ Rx(.3), .003, g('#d8ae5c', rng.uniform(.7, 1.1)))
def pastry_case(b, M, W=1.12, D=.46, HH=.40):
    """glass display on the counter, open to the back"""
    rng = np.random.default_rng(8); z = 0; b.box((0, 0, .012), (W, D, .024), M['inox'], bevel=.004); g = M['pane']
    for p in ([(-W/2, -D/2, .02), (W/2, -D/2, .02), (W/2, -D/2+.05, HH), (-W/2, -D/2+.05, HH)], [(-W/2, -D/2+.05, HH), (W/2, -D/2+.05, HH), (W/2, D/2, HH), (-W/2, D/2, HH)], [(-W/2, D/2, .02), (-W/2, -D/2, .02), (-W/2, -D/2+.05, HH), (-W/2, D/2, HH)], [(W/2, -D/2, .02), (W/2, D/2, .02), (W/2, D/2, HH), (W/2, -D/2+.05, HH)]): b.quad(p, g)
    for x in (-W/2, W/2): b.tube([(x, -D/2, .02), (x, -D/2+.05, HH), (x, D/2, HH)], .006, M['chrome'], 8); b.tube([(x, D/2, 0), (x, D/2, HH)], .006, M['chrome'], 8)
    b.tube([(-W/2, -D/2+.05, HH), (W/2, -D/2+.05, HH)], .006, M['chrome'], 8); b.box((0, -D/2+.075, HH-.012), (W-.04, .02, .014), M['strip'], bevel=.003)
    b.quad([(-W/2+.02, -D/2+.10, .215), (W/2-.02, -D/2+.10, .215), (W/2-.02, D/2-.02, .215), (-W/2+.02, D/2-.02, .215)], g); b.tube([(-W/2+.01, -D/2+.10, .215), (W/2-.01, -D/2+.10, .215)], .004, M['chrome'], 7)
    for x, k in ((-.37, 'kaese'), (.0, 'kirsch'), (.37, 'apfel')): cake_round(b, M, (x, .0, .026), k, rng, cut=rng.integers(1, 4))
    b.box((-.30, .04, .222), (.42, .24, .006), M['oak'], bevel=.003); b.box((.27, .04, .222), (.46, .24, .006), M['china'], bevel=.003)
    for i in range(7): croissant(b, M['cakec'], (-.46+(i % 4)*.105+rng.normal()*.006, -.02+(i//4)*.11, .224), rng.normal()*.4, rng.uniform(.88, 1.02), rng)
    for i in range(10):
        x, y = .09+(i % 5)*.088, -.02+(i//5)*.10; b.lathe([(.001, 0), (.026, 0), (.035, .035), (.040, .040), (.034, .056), (.018, .066), (.001, .068)], (x, y, .226), M['cakec'], 14, glow=np.array(srgb('#5a3018' if i % 3 else '#b87a3a')[:3])*rng.uniform(.8, 1.2))
def coat(b, m, c, h=1.02, w=.42, rng=None, nrm=(0, -1)):
    """coat on a hook: soft folded sheet"""
    rng = rng or np.random.default_rng(0); a = np.linspace(0, 2*np.pi, 49); z = np.linspace(0, 1, 22); A, Z = np.meshgrid(a, z, indexing='ij'); ww = np.interp(Z, [0, .05, .16, .4, 1], [.05, .11, w/2*.82, w/2*.8, w/2]); d = np.interp(Z, [0, .06, .2, 1], [.03, .06, .085, .11]); f = 1+(.10+.16*Z)*np.sin(A*7+rng.random()*6+Z*1.4)*np.clip(Z*3, 0, 1)
    b.grid(np.stack([ww*np.cos(A)*(1+.06*np.sin(Z*6)), d*np.sin(A)*f, -Z*h-.02*np.cos(A*3)*Z], -1)+np.asarray(c, float), m, np.stack([A*w*.5, Z*h], -1), flip=True)
    for s in (-1, 1): b.tube(np.asarray(c, float)+spline([(s*w*.36, 0, -.14), (s*w*.50, -.02, -.32), (s*w*.52, -.035, -.52), (s*w*.49, -.03, -.72)], 14), np.linspace(.062, .05, 14), m, 12)

# ------------------------------------------------------------------ the set
def print_wall(col, M, what):
    """short plastered wall behind table 1 (y=2) with the print of props_texte.druck_kreis ('kreis') or only its nail ('nagel')"""
    import props_texte; x0, x1, y, t = -.86, 1.50, 2.0, .22; b = MB(50); f = Frame(b, (x0, y, 0), (1, 0, 0), (0, -1, 0)); w = x1-x0; wall_sheet(b, f.o, (1, 0, 0), w, H, [], M['wall'], nrm=(0, -1, 0)); wainscot(f, 0, w, 1.05, M['panel'])
    wall_sheet(b, (x0, y+t, 0), (1, 0, 0), w, H, [], M['wall'], nrm=(0, 1, 0)); [wall_sheet(b, (x, y, 0), (0, 1, 0), t, H, [], M['wall'], nrm=(s, 0, 0)) for x, s in ((x0, -1), (x1, 1))]
    pw, ph, r = .50, .65, .018; u, v = .62-x0-pw/2, 1.36
    if what == 'nagel': f.tube([(u+pw/2, v+ph-.03, 0), (u+pw/2, v+ph-.020, .034)], .0045, M['black'], 10)
    else:
        M['druck'] = picture('druck', props_texte.druck_kreis(), .4); f.pic(u, v, pw, ph, .012, M['druck'])
        for a, c, d, e in ((u-r, u+pw+r, v-r, v), (u-r, u+pw+r, v+ph, v+ph+r), (u-r, u, v, v+ph), (u+pw, u+pw+r, v, v+ph)): f.box(a, c, d, e, 0, .026, M['black'], .002)
    b.obj('bildwand', col)

def build(variant='tag', wandbild=None):
    import time; t0 = time.time(); day = variant != 'abend'; sc = bpy.context.scene; world._glb.clear(); keep = world.GLB
    col = bpy.data.collections.new('SET'); sc.collection.children.link(col); M = materials(day); rng = np.random.default_rng(12); L = {}; ref = 5200 if day else 3300
    W, D = X1-X0, Y1-Y0
    # floor, ceiling, beams
    b = MB(1); g = np.linspace(0, 1, 2); b.quad([(X0, Y0-.4, 0), (X1, Y0-.4, 0), (X1, Y1+2.2, 0), (X0, Y1+2.2, 0)], M['floor'], [(0, 0), (W, 0), (W, D+2.6), (0, D+2.6)]); b.obj('boden', col)
    b = MB(2); b.quad([(X0, Y1, H), (X1, Y1, H), (X1, Y0, H), (X0, Y0, H)], M['ceil'], [(0, 0), (W, 0), (W, D), (0, D)])
    for y in np.arange(Y0+.55, Y1, 1.18): b.box((X0+W/2, y, H-.09), (W, .15, .19), M['beam'], bevel=.012)
    b.obj('decke', col)
    # ---- street front (wild): windows, door, curtains, radiators
    b = MB(3); f = Frame(b, (X0, Y0, 0), (1, 0, 0), (0, 1, 0)); wall_sheet(b, f.o, (1, 0, 0), W, H, FRONT, M['wall'], nrm=(0, 1, 0), depth=.30, reveal=M['frame'])
    for i, (u0, u1, v0, v1) in enumerate(FRONT[:2]):
        window(b, f, u0, u1, v0, v1, M['frame'], M['pane'], (2 if i == 0 else 1, 1), .30); f.box(u0-.05, u1+.05, v0-.035, v0+.002, -.14, .16, M['oak'], .008)
        for a, c, d, e in ((u0-.10, u0, v0-.03, v1+.10), (u1, u1+.10, v0-.03, v1+.10), (u0-.104, u1+.104, v1, v1+.105)): f.box(a, c, d, e, 0, .022 if a in (u0-.10, u1) else .026, M['frame'], .006)
        radiator(f, u0+.25, u1-.45, .10, .34, M['radi']); f.tube([(u0-.03, 1.42, .05), (u1+.03, 1.42, .05)], .008, M['brass'], 8)
        for s in (-.045, u1-u0+.045): b.lathe([(.001, -.018), (.014, -.012), (.018, 0), (.014, .012), (.001, .018)], f.at(u0+s, 1.42, .05), M['brass'], 12)
    wainscot(f, 0, FRONT[0][0]-.1, 1.05, M['panel']); wainscot(f, FRONT[0][1]+.1, FRONT[1][0]-.1, 1.05, M['panel']); wainscot(f, FRONT[1][1]+.1, FRONT[2][0]-.1, 1.05, M['panel']); wainscot(f, FRONT[2][1]+.1, W, 1.05, M['panel'])
    f.box(FRONT[0][0], FRONT[0][1], 0, .10, 0, .02, M['panel']); f.box(FRONT[1][0], FRONT[1][1], 0, .10, 0, .02, M['panel'])
    u0, u1, v0, v1 = FRONT[2]                                                                                               # door with glass, brass handle, transom light
    for a, c, d, e in ((u0, u0+.05, 0, v1), (u1-.05, u1, 0, v1), (u0, u1, v1-.05, v1), (u0, u1, 2.14, 2.20)): f.box(a, c, d, e, -.20, -.08, M['frame'], .006)
    for a, c, d, e in ((u0-.10, u0, 0, v1+.10), (u1, u1+.10, 0, v1+.10), (u0-.104, u1+.104, v1, v1+.105)): f.box(a, c, d, e, 0, .022 if a in (u0-.10, u1) else .026, M['frame'], .006)
    a, c = u0+.055, u1-.055
    for p in ((a, a+.12, .01, 2.135), (c-.12, c, .01, 2.135), (a+.12, c-.12, .01, .30), (a+.12, c-.12, 1.99, 2.135), (a+.12, c-.12, .78, .90)): f.box(*p, -.165, -.12, M['counter'], .006)
    f.box(a+.12, c-.12, .30, .78, -.155, -.135, M['counter'], .004); f.box(a+.17, c-.17, .35, .73, -.137, -.128, M['counter'], .008)
    for p, q in (((a+.12, .90), (c-.12, 1.99)), ((u0+.05, 2.2), (u1-.05, v1-.05))): b.quad([f.at(p[0], p[1], -.142), f.at(q[0], p[1], -.142), f.at(q[0], q[1], -.142), f.at(p[0], q[1], -.142)], M['pane'])
    hx = a+.06; f.box(hx-.022, hx+.022, .93, 1.15, -.12, -.114, M['brass'], .004); f.tube([(hx, 1.07, -.115), (hx, 1.07, -.06)], .009, M['brass'], 10); f.tube([(hx, 1.07, -.062), (hx+.05, 1.072, -.056), (hx+.125, 1.068, -.058)], [.010, .009, .010], M['brass'], 10)
    f.pic((a+c)/2-.14, 1.50, .28, .14, -.115, M['geoeffnet']); f.tube([((a+c)/2-.10, 1.64, -.115), ((a+c)/2, 1.76, -.118), ((a+c)/2+.10, 1.64, -.115)], .0014, M['rubber'], 5)
    f.tube([(c-.10, 2.13, -.10), (c-.10, 2.19, -.085), (c-.04, 2.21, -.07)], .004, M['brass'], 6); b.lathe([(.001, .05), (.012, .048), (.020, .02), (.032, 0), (.029, .002)], f.at(c-.10, 2.06, -.095), M['brass'], 18)
    f.box(u0, u1, -.004, .012, -.30, .0, M['stone_grey'], .004); f.pic((u0+u1)/2-.17, 2.78, .34, .17, .03, M['exit']); f.box((u0+u1)/2-.175, (u0+u1)/2+.175, 2.775, 2.955, 0, .028, M['white'], .004)
    f.box(u0-.22, u0-.14, 1.10, 1.18, 0, .012, M['white'], .004); f.box(u0-.205, u0-.155, 1.115, 1.165, .01, .016, M['white'], .003)
    img_quad(b, f.at(FRONT[0][1]-.55, 1.60, -.21), (-1, 0, 0), (0, 0, 1), 1.70, .60, M['fenster'])
    fr = b.obj('wand_vorn', col)
    c_ = MB(4); f4 = Frame(c_, (X0, Y0, 0), (1, 0, 0), (0, 1, 0))                                                             # half curtains
    m, n = new_mat('k_gardine'); uv = uvn(n); wv = n.noise(n.scale(uv, (900, 900, 1)), 1, 1); cc = n.mix(1, n.rgb(srgb('#efe7d6')), n.ramp(n.noise(posn(n), 5, 4), .3, .8, 1, .88), 'MULTIPLY'); sh = n('ShaderNodeMixShader', None, _0=.55, _1=P(n, Base_Color=cc, Roughness=.9), _2=n('ShaderNodeBsdfTranslucent', None, Color=cc)); finish(n, n('ShaderNodeMixShader', None, _0=.20, _1=sh, _2=n('ShaderNodeBsdfTransparent'))); M['gardine'] = m
    def cafe_curtain(F, u0, u1, v1, h, w):
        u = np.linspace(u0, u1, int((u1-u0)*90)); v = np.linspace(0, 1, 9); U, V = np.meshgrid(u, v, indexing='ij'); ph = U*2*np.pi/.085+1.3*np.sin(U*5); am = .012*(.55+.75*V)*(1+.4*np.sin(U*13)); Q = F.at(0, 0, 0)+U[..., None]*F.ex+(v1-h*V+.004*np.sin(ph+1))[..., None]*np.array([0, 0, 1])+(w+am*np.sin(ph))[..., None]*F.n; F.b.grid(Q, M['gardine'], np.stack([U, V*h], -1))
    for u0, u1, v0, v1 in FRONT[:2]: q = (u1-u0)*.30; cafe_curtain(f4, u0, u0+q, 1.44, .84, .05); cafe_curtain(f4, u1-q*.9, u1, 1.44, .84, .05)
    c_.obj('gardinen_vorn', col)
    # ---- left wall (wild): brick, two windows, sconces
    b = MB(5); f = Frame(b, (X0, Y0, 0), (0, 1, 0), (1, 0, 0)); wall_sheet(b, f.o, (0, 1, 0), D, H, LEFT_, M['brickw'], z0=1.05, nrm=(1, 0, 0), depth=.28, reveal=M['frame']); wall_sheet(b, f.o, (0, 1, 0), D, H, LEFT_, M['wall'], z1=1.05, nrm=(1, 0, 0), depth=.28)
    for u0, u1, v0, v1 in LEFT_:
        window(b, f, u0, u1, v0, v1, M['frame'], M['pane'], (1, 1), .28); f.box(u0-.05, u1+.05, v0-.035, v0+.002, -.13, .13, M['oak'], .008); f.tube([(u0-.03, 1.50, .03), (u1+.03, 1.50, .03)], .007, M['brass'], 8); f.box(u0-.04, u1+.04, v1, v1+.14, -.02, .012, M['beam'], .008)
        q = (u1-u0)*.24; cafe_curtain(f, u0, u0+q, 1.52, .66, .03); cafe_curtain(f, u1-q, u1, 1.52, .66, .03)
    cuts = [0]+[x for o in LEFT_ for x in (o[0]-.06, o[1]+.06)]+[D]
    for i in range(0, len(cuts), 2): wainscot(f, cuts[i], cuts[i+1], 1.05, M['panel'])
    for u0, u1, v0, _ in LEFT_: wainscot(f, u0-.06, u1+.06, v0-.04, M['panel'])
    b.obj('wand_links', col)
    # ---- right wall (wild): plaster, wainscot, pictures, shelf, coats
    b = MB(6); f = Frame(b, (X1, Y0, 0), (0, 1, 0), (-1, 0, 0)); wall_sheet(b, f.o, (0, 1, 0), D, H, [], M['wall'], nrm=(-1, 0, 0)); wainscot(f, 0, 6.35, 1.05, M['panel']); wainscot(f, 7.35, D, 1.05, M['panel'])
    f.box(6.40, 7.30, .01, 2.06, .0, .010, M['chair_g'], .004); [f.box(a, c, d, e, .008, .034, M['chair_g'], .004) for a, c, d, e in ((6.402, 6.52, .01, 2.058), (7.18, 7.298, .01, 2.058), (6.52, 7.18, .01, .24), (6.52, 7.18, 1.90, 2.058), (6.52, 7.18, .90, 1.04), (6.80, 6.90, .24, .90), (6.80, 6.90, 1.04, 1.90))]; [f.box(a, c, 0, e, 0, .05, M['frame'], .006) for a, c, e in ((6.31, 6.40, 2.06), (7.30, 7.39, 2.06))]; f.box(6.305, 7.395, 2.06, 2.155, 0, .056, M['frame'], .006); f.pic(6.75, 1.62, .20, .10, .05, M['wc']); f.tube([(6.47, 1.03, .03), (6.47, 1.03, .085), (6.59, 1.03, .085)], .009, M['brass'], 9)
    def framed(F, u, v, w, h, mat, fm, t=.028, mount=.045):
        F.box(u-t, u+w+t, v-t, v, 0, .028, fm, .004); F.box(u-t, u+w+t, v+h, v+h+t, 0, .028, fm, .004); F.box(u-t, u, v, v+h, 0, .028, fm, .004); F.box(u+w, u+w+t, v, v+h, 0, .028, fm, .004); F.box(u, u+w, v, v+h, .002, .010, M['white'], .001); F.pic(u+mount, v+mount, w-2*mount, h-2*mount, .012, mat); F.b.quad([F.at(u, v, .019), F.at(u+w, v, .019), F.at(u+w, v+h, .019), F.at(u, v+h, .019)], M['pane'])
    framed(f, 2.65, 1.42, .46, .64, M['bild1'], M['oak_dark']); framed(f, 3.28, 1.72, .56, .40, M['bild3'], M['black']); framed(f, 3.30, 1.36, .22, .27, M['bild2'], M['oak']); framed(f, 3.62, 1.38, .22, .24, M['bild3'], M['oak_dark']); framed(f, 4.02, 1.45, .40, .56, M['bild2'], M['oak'])
    f.box(4.75, 6.05, 1.78, 1.81, .0, .20, M['oak'], .004); f.box(4.75, 6.05, 1.44, 1.47, .0, .20, M['oak'], .004); [f.box(u, u+.02, 1.36, 1.86, 0, .19, M['iron'], .003) for u in (4.85, 5.93)]
    def books(F, u0, u1, v, d=.15):
        u = u0
        while u < u1:
            w, h = rng.uniform(.016, .045), rng.uniform(.17, .25); k = np.array(srgb(rng.choice(['#7a3a2c', '#c2a36a', '#3d4f5e', '#5d6b4a', '#e2d8c0', '#8a5b3a', '#2f2b2a', '#a8543c', '#6f7f8a', '#cdbfa0']))[:3]); t = rng.normal()*.03 if rng.random() < .85 else .22
            F.box(u, u+w, v, v+h, .03, .03+d*rng.uniform(.8, 1), M['goods'], .002, rot=Ry(t), glow=k); F.box(u+w*.12, u+w*.88, v+h-.004, v+h-.001, .034, .03+d*.78, M['goods'], .001, rot=Ry(t), glow=np.array([.75, .70, .58])); u += w+.0012+abs(math.sin(t))*.12
    books(f, 4.90, 5.42, 1.81); books(f, 5.02, 5.88, 1.47); jar(b, f.at(5.55, 1.81, .1), .045, .15, M['clear'], M['beans'], M['steel']); bottle(b, f.at(5.72, 1.81, .1), .035, .27, M['green_glass'], M['oak'])
    f.box(.35, 1.75, 1.66, 1.78, 0, .022, M['oak_dark'], .006); coats = [(.55, M['coat1'], .98), (1.02, M['coat2'], 1.08), (1.55, M['cush_b'], .85)]
    for u in (.55, .79, 1.02, 1.28, 1.55): f.tube([(u, 1.72, .02), (u, 1.715, .07), (u, 1.735, .10), (u, 1.765, .105)], .007, M['brass'], 8)
    for u, mt, h in coats:
        q = MB(20); coat(q, mt, (0, 0, 0), h, .42, np.random.default_rng(int(u*100))); q.obj('mantel', col, Matrix.Translation(Vector(f.at(u, 1.74, .115))) @ Matrix.Rotation(-math.pi/2, 4, 'Z'))
    b.obj('wand_rechts', col)
    # ---- back wall: tiles, shelves, kitchen door opening, boards
    bw = [(.75, 1.70, 0, 2.12)]; b = MB(7); f = Frame(b, (X0, Y1, 0), (1, 0, 0), (0, -1, 0)); wall_sheet(b, f.o, (1, 0, 0), 2.2, H, bw, M['wall'], nrm=(0, -1, 0), depth=.16, reveal=M['frame']); wall_sheet(b, f.o+[2.2, 0, 0], (1, 0, 0), W-2.2, H, [], M['tile'], z0=.85, z1=2.46, nrm=(0, -1, 0)); wall_sheet(b, f.o+[2.2, 0, 0], (1, 0, 0), W-2.2, H, [], M['wall'], z0=2.46, nrm=(0, -1, 0)); wall_sheet(b, f.o+[2.2, 0, 0], (1, 0, 0), W-2.2, H, [], M['wall'], z1=.85, nrm=(0, -1, 0))
    f.box(2.2, W, 2.455, 2.485, 0, .02, M['oak_dark'], .004); wainscot(f, 0, .66, 1.05, M['panel'], .3); wainscot(f, 1.79, 2.2, 1.05, M['panel'], .4)
    for a, c, d, e in ((.66, .75, 0, 2.12), (1.70, 1.79, 0, 2.12), (.655, 1.795, 2.12, 2.215)): f.box(a, c, d, e, 0, .03, M['frame'], .006)
    framed(f, 1.90, 1.36, .22, .30, M['bild2'], M['oak'])
    b.lathe([(.001, .0), (.125, .0), (.135, -.01), (.135, -.035), (.122, -.035), (.120, -.018)], f.at(2.01, 1.95, .0), M['black'], 36, 1); 
    b.obj('wand_hinten', col)
    q = MB(21); q.lathe([(.001, 0), (.120, 0)], (0, 0, 0), M['white'], 36); [q.box((.098*math.sin(a), .098*math.cos(a), .001), (.005, .02 if i % 3 else .032, .001), M['black'], Rz(-a), .0004) for i, a in enumerate(np.arange(12)*math.pi/6)]; q.box((.022, .018, .003), (.007, .06, .0015), M['black'], Rz(-.95), .0005); q.box((-.03, .026, .004), (.005, .09, .0015), M['black'], Rz(.85), .0005); q.lathe([(.001, .008), (.008, .006), (.008, 0)], (0, 0, 0), M['black'], 12); q.obj('uhr', col, Matrix.Translation((X0+2.01, Y1-.02, 1.95)) @ Matrix.Rotation(math.pi/2, 4, 'X'))
    b = MB(8); K = Frame(b, (X0, Y1+2.0, 0), (1, 0, 0), (0, -1, 0)); b.quad([K.at(0, 0), K.at(2.6, 0), K.at(2.6, 2.6), K.at(0, 2.6)], M['tile']); b.quad([(X0+2.5, Y1+.16, 0), (X0+2.5, Y1+2, 0), (X0+2.5, Y1+2, 2.6), (X0+2.5, Y1+.16, 2.6)], M['kitchen']); b.quad([(X0, Y1+2, 0), (X0, Y1+.16, 0), (X0, Y1+.16, 2.6), (X0, Y1+2, 2.6)], M['kitchen']); b.quad([(X0, Y1+.16, 2.6), (X0+2.6, Y1+.16, 2.6), (X0+2.6, Y1+2, 2.6), (X0, Y1+2, 2.6)], M['kitchen'])
    K.box(.2, 2.4, .86, .90, 0, .6, M['inox'], .006); K.box(.25, 2.35, .1, .86, .02, .55, M['inox'], .006); K.box(.3, 2.3, 1.5, 1.52, 0, .28, M['inox'], .004); K.tube([(.4, 1.42, .2), (2.2, 1.42, .2)], .008, M['steel'])                      # kitchen behind the opening
    for i, u in enumerate(np.arange(.5, 2.2, .24)): r = rng.uniform(.06, .11); b.lathe([(.001, 0), (r, 0), (r, r*.9), (r*1.04, r*.92), (r*.96, r*.9), (r*.96, .01), (.001, .01)], K.at(u, 1.52, .15), M['inox'], 20); K.tube([(u+.05, 1.42, .2), (u+.05, 1.40, .2), (u+.05, 1.12, .19)], .006, M['steel'], 6); b.lathe([(.001, 0), (.05, .004), (.055, .02), (.05, .02)], K.at(u+.05, 1.08, .19), M['steel'], 14, 1)
    for u, r, h in ((.8, .14, .20), (1.25, .11, .13), (1.7, .16, .24)): b.lathe([(.001, 0), (r, 0), (r, h), (r*1.03, h), (r*.97, h-.01), (r*.97, .01), (.001, .01)], K.at(u, .90, .32), M['inox'], 24)
    b.obj('kueche', col); L['kueche'] = area(col, (X0+1.25, Y1+1.0, 2.5), (X0+1.25, Y1+1.0, 0), 1.6, .5, 40 if day else 30, wb(4000, ref), 'kueche')
    # chalk boards above the work counter / next to the kitchen
    for x, z, w, h, k in ((2.92, 1.52, .66, .88, 'tafel1'), (3.68, 1.52, .66, .88, 'tafel2')):
        b = MB(9); f = Frame(b, (0, Y1, 0), (1, 0, 0), (0, -1, 0)); framed_ = [(x-.04, x+w+.04, z-.04, z), (x-.04, x+w+.04, z+h, z+h+.04), (x-.04, x, z, z+h), (x+w, x+w+.04, z, z+h)]; [f.box(*q, .0, .035, M['oak_dark'], .005) for q in framed_]; f.pic(x, z, w, h, .015, M[k]); b.obj('tafel', col)
    # ---- counter
    cx0, cx1, cy, cd, ch = -1.6, 3.35, 2.90, .66, 1.05; b = MB(10); f = Frame(b, (cx0, cy, 0), (1, 0, 0), (0, -1, 0)); cw = cx1-cx0; n = 8; d = cw/n
    b.box((cx0+cw/2, cy+.03, ch/2-.02), (cw, .03, ch-.06), M['counter'], bevel=.003); [b.box((x, cy+cd/2, ch/2-.02), (.03, cd-.04, ch-.06), M['counter'], bevel=.003) for x in (cx0+.015, cx1-.015)]; f.box(0, cw, 0, .11, -.05, -.02, M['black'], .003); f.box(0, cw, .11, .20, -.02, .006, M['counter'], .005); f.box(0, cw, .90, 1.005, -.02, .006, M['counter'], .005)
    for i in range(n+1): f.box(max(0, i*d-.045), min(cw, i*d+.045), .20, .90, -.02, .006, M['counter'], .005)
    for i in range(n): f.box(i*d+.075, (i+1)*d-.075, .235, .865, -.016, -.004, M['counter'], .010)
    f.tube([(.02, .17, .075), (cw-.02, .17, .075)], .016, M['brass'], 12); [f.tube([(u, .17, .075), (u, .12, .01)], .008, M['brass'], 7) for u in np.linspace(.3, cw-.3, 5)]; b.box((cx0+cw/2, cy+cd-.22, .60), (cw-.06, .40, .02), M['oak'], bevel=.002)
    top = [(cx0-.04+i*(cw+.08)/3, cx0-.04+(i+1)*(cw+.08)/3) for i in range(3)]; 
    for i in range(5): y0 = cy-.055+i*(cd+.075)/5; [b.box(((a+c)/2, y0+(cd+.075)/10, ch-.02), (c-a-.0008, (cd+.075)/5-.0008, .042), M['oak'], bevel=.003, glow=np.array([1, .97, .92])*rng.uniform(.80, 1.10)) for a, c in top]
    flag(b.obj('theke', col), near=True)
    b = MB(11); pastry_case(b, M); flag(b.obj('kuchenvitrine', col, T(-.93, cy+.30, ch+.001)), near=True)
    b = MB(12); z = ch+.001                                                                                                  # till, reader, tip jar, dome, cups
    R = Rz(math.pi) @ Rx(-.95); o = np.array([1.52, cy+.36, z]); b.box(o+[0, 0, .012], (.20, .18, .024), M['black'], bevel=.006); b.box(o+[0, .02, .09], (.05, .03, .15), M['black'], Rx(-.3), .008); c0 = o+[0, .0, .185]; b.box(c0, (.31, .20, .012), M['black'], R @ np.diag([1, 1, 1]), .005); s_ = [c0+R @ np.array(q) for q in ((-.145, -.09, .0068), (.145, -.09, .0068), (.145, .09, .0068), (-.145, .09, .0068))]; b.quad(s_, M['screen'], [(0, 0), (1, 0), (1, 1), (0, 1)])
    b.box((1.27, cy+.18, z+.022), (.075, .15, .032), M['black'], Rx(.18), .010); b.box((1.27, cy+.205, z+.0425), (.058, .055, .003), M['screen'], Rx(.18), .001); [b.box((1.27+(i % 3-1)*.018, cy+.165-(i//3)*.017, z+.0355-(i//3)*.003), (.013, .011, .004), M['radi'], Rx(.18), .002) for i in range(9)]
    b.lathe([(.001, 0), (.05, 0), (.055, .008), (.055, .12), (.050, .135), (.052, .14)], (1.12, cy+.12, z), M['clear'], 26); [b.lathe([(.001, 0), (.011, 0), (.011, .0022), (.001, .0022)], (1.12+rng.normal()*.018, cy+.12+rng.normal()*.018, z+.006+i*.0021), M['brass'] if i % 2 else M['steel'], 14) for i in range(16)]
    c = np.array([2.28, cy+.34, z]); b.lathe([(.001, 0), (.075, 0), (.07, .008), (.018, .02), (.014, .07), (.02, .10), (.06, .112), (.155, .115), (.158, .122), (.06, .121), (.001, .121)], c, M['china'], 40); cake_round(b, M, c+[0, 0, .115], 'schoko', rng, .125, .07, 3); b.lathe([(.146, .124), (.147, .24), (.135, .275), (.09, .302), (.03, .315), (.001, .317)], c, M['clear'], 40); b.lathe([(.001, .355), (.013, .35), (.016, .338), (.008, .322), (.012, .316), (.001, .315)], c, M['clear'], 14)
    for i, (x, y) in enumerate(((2.70, .20), (2.81, .24), (2.74, .32), (2.86, .35))): [b.lathe([(.001, .003), (.036, .002), (.060, .009), (.0735, .016), (.0725, .0178), (.034, .006), (.001, .006)], (x, cy+y, z+j*.0065), M['china'], 28) for j in range(5+i*2)] if i % 2 == 0 else [b.lathe([(.020, 0), (.029, .012), (.038, .028), (.0435, .056), (.0418, .0565), (.026, .013), (.001, .009)], (x, cy+y, z+j*.030), M['china'], 24) for j in range(4)]
    for i in range(4): stand_card(b, (-1.38+i*.30, cy-.015, z), rng.normal()*.12, .075, .05, M['geoeffnet'] if i > 3 else M['white'], M['white'], .25)
    b.box((3.08, cy+.20, z+.05), (.13, .13, .10), M['oak_dark'], bevel=.004); [b.box((3.08+rng.normal()*.002, cy+.20+rng.normal()*.002, z+.102+i*.0018), (.115, .115, .0014), M['linen'], Rz(rng.normal()*.04), .0004) for i in range(14)]
    b.lathe([(.001, 0), (.045, 0), (.05, .12), (.046, .125), (.043, .01), (.001, .01)], (3.20, cy+.42, z), M['china'], 22); [b.tube([(3.20+.02*math.cos(a), cy+.42+.02*math.sin(a), z+.02), (3.20+.042*math.cos(a), cy+.42+.042*math.sin(a), z+.20)], .0022, M['steel'], 5) for a in np.arange(9)*.7]
    stand_card(b, (.05, cy+.13, z), .15, .13, .185, M['karte'], M['karte'], .16); bud_vase(b, M, (.32, cy+.12, z), rng, M['blue_glass'], [M['petal_w'], M['petal_b']], 4, .11)
    flag(b.obj('theke_dinge', col), near=True)
    # ---- back counter, shelves
    b = MB(13); y0, y1, bh = Y1-.62, Y1, .90; b.box(((cx0+cx1)/2, Y1-.30, bh/2), (cw, .56, bh-.05), M['counter'], bevel=.004); b.box(((cx0+cx1)/2, Y1-.31, bh-.015), (cw+.02, .64, .032), M['inox'], bevel=.004)
    for i in range(9): u = cx0+(i+.5)*cw/9; b.box((u, y0+.045, .46), (cw/9-.02, .02, .74), M['counter'], bevel=.005); b.tube([(u-.05, y0+.02, .76), (u-.05, y0+.005, .76), (u+.05, y0+.005, .76), (u+.05, y0+.02, .76)], .005, M['brass'], 7)
    b.box((-.75, Y1-.33, bh+.002), (.46, .40, .006), M['black'], bevel=.002); b.tube(spline([(-.75, Y1-.10, bh), (-.75, Y1-.10, bh+.24), (-.75, Y1-.16, bh+.32), (-.75, Y1-.26, bh+.31), (-.75, Y1-.29, bh+.24)], 24), .011, M['chrome'], 10)
    for z_, a, c in ((1.52, cx0+.1, 2.80), (1.92, cx0+.1, 2.80), (2.30, cx0+.1, 2.80)): b.box(((a+c)/2, Y1-.13, z_-.014), (c-a, .25, .028), M['oak'], bevel=.004); [b.tube([(u, Y1-.005, z_-.16), (u, Y1-.20, z_-.03), (u, Y1-.23, z_-.03)], .007, M['iron'], 7) for u in np.linspace(a+.2, c-.2, 5)]; b.box(((a+c)/2, Y1-.20, z_-.032), (c-a-.2, .016, .010), M['strip'], bevel=.002)
    def row(x0, x1, z_, kinds, y=Y1-.13):
        x = x0
        while x < x1:
            k = kinds[rng.integers(len(kinds))]; jy = y+rng.normal()*.018
            if k == 'wein': r = .038; bottle(b, (x+r, jy, z_), r, rng.uniform(.29, .32), M[rng.choice(['green_glass', 'brown_glass', 'green_glass'])], M[rng.choice(['petal_r', 'black', 'brass'])], (M['etik'], int(rng.choice([0, 1, 13, 15, 21])))); w = .082
            elif k == 'sirup': r = .034; bottle(b, (x+r, jy, z_), r, .26, M['clear'], M[rng.choice(['white', 'petal_r', 'black'])], (M['etik'], int(rng.choice([2, 3, 5, 14, 16, 20]))), liquid=M[rng.choice(['petal_r', 'cush_o', 'leaf', 'beans'])], neck=.42, shoulder=.66); w = .078
            elif k == 'glas': r = .034; [tumbler(b, M, (x+r, y+dy, z_), r, .11, 0) for dy in (-.06, .03)]; w = .078
            elif k == 'tasse': r = .044; h = rng.integers(2, 5); [b.lathe([(.020, 0), (.029, .012), (.038, .028), (.0435, .056), (.0418, .0565), (.026, .013), (.001, .009)], (x+r, y+dy, z_+j*.031), M['china'], 20) for j in range(h) for dy in (-.05, .045)]; w = .096
            elif k == 'dose': r = rng.uniform(.042, .058); h = rng.uniform(.13, .20); g_ = np.array(srgb(rng.choice(['#8a3b2e', '#c7a15a', '#38504c', '#d8ccb2', '#54616e', '#7f8b62']))[:3]); b.lathe([(.001, 0), (r, 0), (r, h), (r*.98, h+.002)], (x+r, jy, z_), M['goods'], 22, glow=g_); b.lathe([(r*1.02, h-.02), (r*1.02, h+.004), (.001, h+.01)], (x+r, jy, z_), M['goods'], 22, glow=g_*.7); wrap(b, (x+r, jy, z_), r*1.006, h*.18, h*.78, M['etik'], int(rng.choice([6, 7, 8, 9, 10, 12, 18, 22])), turn=rng.normal()*.4); w = 2*r+.012
            elif k == 'glasdose': r = rng.uniform(.045, .06); jar(b, (x+r, jy, z_), r, rng.uniform(.16, .22), M['clear'], M[rng.choice(['beans', 'sugar', 'cakec', 'leaf', 'pollen'])], M['steel'], rng.uniform(.5, .95)); w = 2*r+.014
            elif k == 'tuete': w = .10; h = rng.uniform(.18, .23); g_ = np.array(srgb(rng.choice(['#b08a5c', '#2e2a28', '#b08a5c', '#d9cfba']))[:3]); b.box((x+w/2-.008, jy, z_+h/2), (.084, .058, h), M['goods'], bevel=.012, glow=g_); b.box((x+w/2-.008, jy, z_+h+.012), (.08, .012, .03), M['goods'], bevel=.003, glow=g_*.9); q_ = np.array([x+w/2-.008, jy-.0296, z_+h*.46]); sticker(b, [q_+[-.03, 0, -.032], q_+[.03, 0, -.032], q_+[.03, 0, .032], q_+[-.03, 0, .032]], M['etik'], int(rng.choice([6, 7, 9, 22])))
            else: w = .05
            x += w+(rng.uniform(.0, .012) if rng.random() < .88 else .09)
    row(cx0+.15, .55, 1.52, ['tasse', 'tasse', 'glas']); row(.62, 2.7, 1.52, ['dose', 'glasdose', 'dose', 'tuete']); row(cx0+.15, 1.1, 1.92, ['glas', 'glas', 'glasdose']); row(1.15, 2.7, 1.92, ['sirup', 'sirup', 'wein']); row(cx0+.15, .35, 2.30, ['wein', 'dose']); row(.75, 2.3, 2.30, ['tuete', 'wein', 'dose'])
    for x in (-1.45, -1.28, -1.33, -.35, -.22): r = .05; jar(b, (x, Y1-.18+rng.normal()*.04, bh+.001), r, rng.uniform(.16, .26), M['clear'], M[rng.choice(['beans', 'sugar', 'cakec'])], M['oak'])
    b.box((.06, Y1-.12, bh+.16), (.30, .018, .28), M['oak_dark'], Rx(-.14), .008); b.box((.15, Y1-.15, bh+.13), (.22, .016, .22), M['oak'], Rx(-.17), .008); b.lathe([(.001, 0), (.055, 0), (.062, .02), (.050, .11), (.040, .15), (.044, .17), (.040, .17), (.037, .15), (.046, .11), (.001, .01)], (.42, Y1-.30, bh+.001), M['steel'], 26); b.tube(spline([(.462, Y1-.30, bh+.15), (.51, Y1-.30, bh+.13), (.505, Y1-.30, bh+.07), (.472, Y1-.30, bh+.04)], 14), .005, M['steel'], 7)
    b.lathe([(.001, 0), (.075, 0), (.085, .03), (.075, .16), (.045, .19), (.001, .20)], (.68, Y1-.26, bh+.001), M['steel'], 28); b.tube(spline([(.76, Y1-.26, bh+.05), (.82, Y1-.26, bh+.12), (.86, Y1-.26, bh+.19)], 10), np.linspace(.013, .006, 10), M['steel'], 8); b.tube(spline([(.61, Y1-.26, bh+.18), (.55, Y1-.26, bh+.17), (.55, Y1-.26, bh+.08), (.60, Y1-.26, bh+.04)], 14), .008, M['black'], 8)
    V, U = np.meshgrid(np.linspace(0, 1, 14), np.linspace(-.12, .12, 20)); b.grid(np.stack([2.95+U, y0-.012-.006*np.sin(U*70)*V, .86-V*.42-.02*np.sin(U*25)], -1), M['towel'], np.stack([U, V*.42], -1)); b.tube([(2.76, y0-.008, .865), (3.14, y0-.008, .865)], .006, M['brass'], 8)
    b.lathe([(.001, 0), (.12, 0), (.13, .10), (.125, .10), (.115, .01), (.001, .01)], (3.05, Y1-.30, bh+.001), M['china'], 30); [b.lathe([(.001, -.036), (.022, -.030), (.036, -.006), (.036, .010), (.022, .032), (.006, .028)], (3.05+.05*math.cos(a), Y1-.30+.05*math.sin(a), bh+.075+.02*(i % 2)), M['cakec'], 18, glow=np.array(srgb('#c79a2e' if i % 3 else '#a83a2a')[:3])) for i, a in enumerate(np.arange(6)*1.05)]
    b.obj('ruecktheke', col)
    b = MB(14); espresso(b, M, day); b.obj('espressomaschine', col, T(1.78, Y1-.32, bh+.001)); b = MB(15); grinder(b, M); gr = b.obj('muehle', col, T(1.20, Y1-.32, bh+.001)); inst(gr, col, T(2.38, Y1-.33, bh+.001, .1))
    # ---- lamps
    b = MB(16); prof = [(.022, .20), (.030, .165), (.060, .150), (.125, .105), (.172, .045), (.185, .0), (.190, -.004)]; b.lathe(prof, (0, 0, 0), M['shade'], 40); b.lathe([(r-.004 if r > .03 else r, z-.003) for r, z in prof][::-1], (0, 0, 0), M['shade_in'], 40); b.lathe([(.001, .215), (.022, .21), (.024, .18), (.022, .10), (.016, .09), (.001, .09)], (0, 0, 0), M['brass'], 18); b.lathe([(.001, -.022), (.018, -.016), (.030, .010), (.030, .025), (.018, .060), (.014, .092)], (0, 0, 0), M['bulbw'], 20)
    pend = b.obj('pendel', col); b = MB(17); pl = [(0, .02, 2.02, 'tisch1'), (1.98, 1.28, 2.05, 'tisch2'), (-2.75, -2.05, 2.05, 'tisch5'), (-3.1, 1.05, 2.05, 'tisch3'), (-1.72, 1.86, 2.05, 'tisch6'), (3.75, .55, 2.05, 'tisch4'), (-.55, 3.05, 2.12, 't1'), (.95, 3.05, 2.12, 't2'), (2.45, 3.05, 2.12, 't3')]
    for i, (x, y, z, k) in enumerate(pl):
        o = pend if i == 0 else inst(pend, col, Matrix()); o.matrix_world = T(x, y, z, i*1.3); b.tube([(x, y, z+.21), (x+.002, y, (z+H)/2), (x, y, H-.02)], .0032, M['rubber'], 6); b.lathe([(.001, -.035), (.045, -.03), (.05, 0)], (x, y, H), M['brass'], 20); q = lamp_light(col, (x, y, z+.005), (9 if day else 42)*(1 if i < 6 else .8), 2750, .03, 'pendel_'+k); q.data.color = wb(2750, ref); L['pendel_'+k] = q
    b.obj('kabel', col); b = MB(18)
    for y in (-.45, 2.35):                                                                                                    # wall lamps on the brick wall
        o = np.array([X0, y, 1.78]); b.lathe([(.001, .02), (.035, .018), (.04, 0)], o+[.004, 0, 0], M['brass'], 18); b.tube(spline([o+[0, 0, 0], o+[.08, 0, -.02], o+[.12, 0, .05]], 12), .006, M['brass'], 8); b.lathe([(.04, .13), (.062, .06), (.075, 0), (.077, 0)], o+[.12, 0, .06], M['linen'], 26); b.lathe([(.001, .0), (.02, .02), (.02, .05), (.01, .08)], o+[.12, 0, .06], M['bulbw'], 14); q = lamp_light(col, o+[.12, 0, .10], 6 if day else 15, 2700, .03, 'wand'); q.data.color = wb(2700, ref); L[f'wand{y}'] = q
    b.obj('wandlampen', col)
    L['regal'] = area(col, (.6, Y1-.27, 2.62), (.6, Y1-.1, 1.0), 4.2, .06, 22 if day else 30, wb(2900, ref), 'regal', False)
    # ---- tables and chairs
    b = MB(30); bent_chair(b, M['bent'], M['cane']); chA = b.obj('stuhl_bugholz', col); b = MB(31); ladder_chair(b, M['chair_g'], cushion=M['cush_s']); chB = b.obj('stuhl_gruen', col); b = MB(32); ladder_chair(b, M['chair_c']); chC = b.obj('stuhl_creme', col)
    def table(name, x, y, w, d, seed, near=False, mat='oak', rot=0.0):
        q = MB(seed); r_ = np.random.default_rng(seed); table_top(q, M[mat], w, d, rng=r_); pedestal(q, M['castiron'], .715); return flag(q.obj(name, col, T(x, y, 0, rot)), near=near)
    table('tisch1', 0, 0, .74, .84, 41, True); table('tisch2', 1.98, 1.28, .78, .74, 42, True, 'oak_dark'); table('tisch3', -3.05, 1.05, .70, .90, 43); table('tisch4', 3.78, .45, .72, .72, 44, mat='oak_dark'); table('tisch5', -2.75, -2.0, 1.15, .72, 45); table('tisch6', -1.72, 1.86, .70, .70, 46, mat='oak_dark', rot=.06)
    seats = [(chA, -.73, 0, 90, 1), (chA, .73, 0, -90, 1), (chB, 1.98, 2.0, 0, 1), (chC, 2.03, .56, 172, 1), (chC, -2.30, 1.08, -98, 0), (chA, 3.80, -.28, 185, 0), (chA, 3.74, 1.16, 4, 0), (chB, -2.35, -1.36, 8, 0), (chC, -3.15, -1.30, -14, 0), (chA, -1.95, -2.02, -80, 0), (chB, -1.70, 2.47, 12, 0), (chC, -1.08, 1.80, -76, 0)]; used = set()
    for s, x, y, h, nr in seats:
        X = T(x, y, 0, math.radians(h)); o = s if s.name not in used else inst(s, col, X, s.name+'_i'); used.add(s.name); o.matrix_world = X; flag(o, near=bool(nr))
    b = MB(33); bx, by0, by1 = X0+.29, .15, 2.35; b.box((bx, (by0+by1)/2, .43), (.46, by1-by0, .035), M['oak_dark'], bevel=.006); [b.box((bx+.02, y, .21), (.38, .035, .41), M['oak_dark'], bevel=.004) for y in (by0+.1, (by0+by1)/2, by1-.1)]
    b.box((X0+.07, (by0+by1)/2, .80), (.03, by1-by0, .10), M['oak_dark'], Ry(-.12), .006); pillow(b, M['cush_o'], (bx+.01, 1.27, .449), .44, 2.05, .055)                                # bench at the left window
    pillow(b, M['cush_b'], (X0+.17, .62, .62), .38, .38, .13, Rz(.1) @ Ry(1.25), 3); pillow(b, M['cush_r'], (X0+.17, 1.95, .62), .40, .40, .13, Rz(-.1) @ Ry(1.22), 5); b.obj('sitzbank', col)
    if wandbild: print_wall(col, M, wandbild)
    # ---- things on the tables
    b = MB(34); z = .7505; bud_vase(b, M, (.02, .23, z), rng, M['blue_glass'], [M['petal_w'], M['petal_r'], M['petal_w']], 4, .11); candle(b, M, (-.10, .29, z)); sugar(b, M, (.13, .30, z)); stand_card(b, (-.24, .33, z), .25, .105, .15, M['karte'], M['karte'], .15); flag(b.obj('tisch1_dinge', col), near=True); b = MB(37); cup(b, M, (-.20, -.27, z), 2.6); cup(b, M, (.21, -.25, z), .5); flag(b.obj('tisch1_tassen', col), near=True)      # shot: "ohne": ["tisch1_tassen"]
    b = MB(35); cup(b, M, (1.93, 1.46, z), 2.4); tumbler(b, M, (2.11, 1.48, z), fill=.55); bud_vase(b, M, (1.73, 1.14, z), rng, M['clear'], [M['petal_b'], M['petal_w']], 3, .10); candle(b, M, (1.83, 1.08, z)); b.lathe([(.001, .004), (.06, .003), (.095, .013), (.096, .015), (.06, .007), (.001, .007)], (2.17, 1.22, z), M['china'], 36)
    for i in range(9): b.box((2.17+rng.normal()*.022, 1.22+rng.normal()*.02, z+.0095), (rng.uniform(.002, .007),)*3, M['cakec'], Rz(rng.random()*3), .0006, np.array(srgb('#b9803f')[:3]))
    spoon_(b, M, (2.15, 1.24, z+.009), .8); flag(b.obj('tisch2_dinge', col), near=True)
    b = MB(36); cup(b, M, (-2.93, .93, z), .5); tumbler(b, M, (-3.06, .78, z), fill=.3); candle(b, M, (-3.12, 1.10, z)); stand_card(b, (-3.18, 1.30, z), 1.9, .105, .15, M['karte'], M['karte'], .15); bud_vase(b, M, (3.80, .50, z), rng, M['clear_amber'], [M['petal_r'], M['petal_w']], 4, .10); candle(b, M, (3.92, .38, z)); sugar(b, M, (3.66, .56, z)); stand_card(b, (3.90, .62, z), -.4, .105, .15, M['karte'], M['karte'], .15)
    bud_vase(b, M, (-2.75, -2.12, z), rng, M['green_glass'], [M['petal_w'], M['petal_b'], M['petal_r']], 5, .11); candle(b, M, (-2.60, -2.18, z)); sugar(b, M, (-2.88, -2.2, z)); cup(b, M, (-2.42, -1.88, z), 2); bud_vase(b, M, (-1.80, 1.94, z), rng, M['blue_glass'], [M['petal_r'], M['petal_w']], 4, .11); candle(b, M, (-1.66, 2.0, z)); stand_card(b, (-1.92, 1.86, z), -.3, .105, .15, M['karte'], M['karte'], .15); cup(b, M, (-1.52, 1.72, z), 1); tumbler(b, M, (-1.62, 1.64, z), fill=.2); N = Rz(.3); nz = [np.array([-3.02, -1.86, z+.004])+N @ np.array(q) for q in ((-.13, -.18, 0), (.13, -.18, .002), (.13, .18, 0), (-.13, .18, .003))]; b.quad(nz, M['zeitung'], [(0, 0), (1, 0), (1, 1), (0, 1)]); b.box((-3.02, -1.86, z+.002), (.262, .362, .003), M['paper'], N, .001); b.obj('tische_dinge', col)
    # ---- plants, stand, mat, umbrella stand, window sill life
    def pl_(n, x, y, z, r, s): place(n, col, (x, y, z), r, s)
    pl_('plant.floor-tall', -3.45, 3.05, 0, .4, 1.12); pl_('plant.floor-02', 2.38, -2.95, 0, 1.0, .82); pl_('plant.floor-tall', 4.18, 2.42, 0, 2.2, 1.0); pl_('plant.floor-02', -3.45, -.5, .0, 2.0, .9)
    for x, y, zz, s in ((-2.9, -3.33, .525, .9), (-1.05, -3.33, .525, 1.05), (.45, -3.33, .525, .95), (1.75, -3.34, .525, 1.1), (-3.92, -1.35, .805, .9), (-3.92, 1.55, .805, 1.0), (.55, 4.87, 2.30, .8), (-1.35, 4.85, 1.92, .7), (3.02, 3.10, 1.051, .8)): pl_('plant.table', x, y, zz, x*7, s)
    [place('stool.bar-metal', col, (x, y, 0), r) for x, y, r in ((2.55, 2.55, 2.9), (3.02, 2.52, 3.4), (-.62, 2.56, 3.0))]
    b = MB(38); U, V = np.meshgrid(np.linspace(0, 1, 60), np.linspace(0, 1, 40), indexing='ij'); wz = .007+.0025*np.sin(U*19+V*5)*np.sin(V*11)+.004*np.exp(-((U-.96)/.02)**2)*np.sin(V*9)**2; Rr = Rz(.06); Q = np.stack([(U-.5)*1.80, (V-.5)*1.20, wz], -1) @ Rr.T+[-.25, -1.75, 0]; b.grid(Q, M['teppich'], np.stack([U, V], -1)); [b.tube([(s*.90, y, .006), (s*(.94+rng.uniform(0, .02)), y+rng.normal()*.008, .003)] @ Rr.T+[-.25, -1.75, 0], .0022, M['linen'], 4) for s in (-1, 1) for y in np.arange(-.59, .59, .013)]; b.obj('teppich', col)
    b = MB(37); b.box((3.32, -2.78, .008), (.95, .60, .016), M['rubber'], bevel=.004); b.lathe([(.001, 0), (.12, 0), (.13, .02), (.13, .48), (.125, .48), (.122, .02), (.001, .02)], (4.36, -2.98, 0), M['brass'], 30)
    for a, mt in ((.3, M['black']), (2.2, M['cush_r'])): p0 = np.array([4.36+.05*math.cos(a), -2.98+.05*math.sin(a), .03]); p1 = p0+[.05*math.cos(a), .05*math.sin(a), .80]; b.tube([p0+(p1-p0)*t for t in np.linspace(0, 1, 9)], [.006, .014, .022, .028, .032, .030, .022, .012, .009], mt, 10); b.tube(spline([p1, p1+[0, 0, .06], p1+[.03, 0, .09], p1+[.06, 0, .06]], 12), .009, M['oak_dark'], 8)
    b.obj('eingang', col)
    # ---- daylight / street
    pano = bpy.data.images.load(os.path.join(ASSETS, 'cafe', 'strasse_%s.exr' % ('day' if day else 'dusk')), check_existing=True); w = bpy.data.worlds.new('k_street'); sc.world = w; w.use_nodes = True; w.node_tree.nodes.clear(); n = NT(w.node_tree); mp = n('ShaderNodeMapping'); n.set(mp, 'Vector', n('ShaderNodeTexCoord').outputs['Generated']); mp.inputs['Rotation'].default_value[2] = math.radians(62); e = n('ShaderNodeTexEnvironment', dict(image=pano)); n.set(e, 'Vector', mp.outputs[0]); bg = n('ShaderNodeBackground', None, _0=e.outputs[0], _1=13 if day else 3.2); n.t.links.new(bg.outputs[0], n('ShaderNodeOutputWorld').inputs[0]); visible_only_camera(w)
    k = 1.0 if day else .045; kk = 6300 if day else 9000
    for i, (u0, u1, v0, v1) in enumerate(FRONT): c = Vector((X0+(u0+u1)/2, Y0-.62, (v0+v1)/2+.25)); L[f'fenster{i}'] = area(col, c, c+Vector((0, 1, -.22)), u1-u0+.3, v1-v0+.2, (105, 88, 36)[i]*k, wb(kk, ref), f'fenster{i}', False)
    for i, (u0, u1, v0, v1) in enumerate(LEFT_): c = Vector((X0-.6, Y0+(u0+u1)/2, (v0+v1)/2+.2)); L[f'seite{i}'] = area(col, c, c+Vector((1, 0, -.2)), u1-u0+.3, v1-v0+.2, 85*k, wb(kk, ref), f'seite{i}', False)
    L['raum'] = area(col, (.35, .85, H-.22), (.35, .85, 0), W*.8, D*.8, 125 if day else 16, wb(5600 if day else 3000, ref), 'raum', False)                  # light scattered back from ceiling and walls
    if day:                                                                                                                 # sun beams: parallel area lights as large as the opening, so nothing floods in when a wild wall is hidden
        sd = Vector((-.30, .80, -.62)).normalized()
        for i, (u0, u1, v0, v1) in enumerate(FRONT[:2]): c = Vector((X0+(u0+u1)/2, Y0-.30, (v0+v1)/2))-sd*.55; o = area(col, c, c+sd, u1-u0-.02, (v1-v0)*.86, 70 if i == 0 else 44, wb(4700, ref), f'sonne{i}', False); o.data.spread = math.radians(2.5); L[f'sonne{i}'] = o
    # wild flags
    for o in col.objects:
        c = o.matrix_world.translation; n_ = o.name
        if n_.startswith(('wand_vorn', 'gardinen_vorn', 'wand_links', 'wand_rechts', 'mantel', 'eingang')) or (o.type == 'MESH' and n_.startswith('p_') and (c.y < Y0+.45 or c.x < X0+.5 or c.x > X1-.5)): o['wild'] = 1
    cy_ = sc.cycles; cy_.max_bounces = 7; cy_.diffuse_bounces = 4; cy_.glossy_bounces = 4; cy_.transmission_bounces = 4; cy_.transparent_max_bounces = 16; cy_.caustics_reflective = False; cy_.caustics_refractive = False; cy_.sample_clamp_indirect = 3; cy_.blur_glossy = .5; cy_.use_light_tree = True
    for o in col.objects:                                             # 'marks': near only for these marks, else part of the plate
        if o.get('near') and o.name.split('.')[0] in ('theke', 'kuchenvitrine', 'theke_dinge'): o['marks'] = 'theke'
    print(f'cafe: built in {time.time()-t0:.1f}s, {len(col.objects)} objects', flush=True); return dict(col=col, marks=dict(MARKS, bild=(.62, 1.98, .12, 0, 'stand')) if wandbild else dict(MARKS), cams=dict(CAMS), exposure=.35 if day else .3, lights=L, materials=M, variant=variant)

def light_actor(target, heading_deg, cam, variant='tag'):
    """day: big soft window key from the street front / left windows, warm lamp rim.  evening: warm pendant key, bluish window rim"""
    T_ = Vector(target); day = variant != 'abend'
    if day:
        win = [Vector((-2, Y0, 1.6)), Vector((1.1, Y0, 1.6)), Vector((X0, -1.8, 1.7)), Vector((X0, 1.0, 1.7))]; c = Vector(cam)-T_; c.z = 0; c.normalize(); src = max(win, key=lambda q: ((q-T_).normalized().dot(c)+.35)/max(1, (q-T_).length)**.6); return rig(T_, cam, src, 1.0, (64, 5900), (7, 6500), (36, 3000), 5200)
    lamp = min([Vector((0, .02, 2)), Vector((1.98, 1.28, 2)), Vector((-.55, 3.05, 2.1)), Vector((.95, 3.05, 2.1)), Vector((2.45, 3.05, 2.1)), Vector((3.75, .55, 2))], key=lambda q: (q-T_).length); return rig(T_, cam, lamp, 1.0, (40, 2950), (6, 3600), (26, 5200), 3300, (.8, .8), 1.7, up=.75)
