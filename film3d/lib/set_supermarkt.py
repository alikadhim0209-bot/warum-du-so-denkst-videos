"""Set 'supermarkt': neighbourhood supermarket, checkout lane 2 at the origin, aisles behind it, fruit on the right, bread on the left, cold wall at the back.
build(variant='tag'|'abend') -> dict(col, marks, cams, exposure, lights, materials);  light_actor(target, heading, cam, variant) -> [lights]
Room x -6..6.4, y -4.4 (glass front) .. 11.6, ceiling 3.15.  The customer lane is left of the belt (-X), the cashier sits right of it (+X) on a 10 cm platform.
All shop goods are invented and brandless; the pack designs come from one PIL atlas (assets/supermarkt/tex)."""
from setkit import *
TX = os.path.join(ASSETS, 'supermarkt', 'tex'); X0, X1, Y0, Y1, H = -6.0, 6.4, -4.4, 11.6, 3.15; AN = (8, 8)
MARKS = dict(kunde=(-.74, -.02, 0, 82, 'stand'), kunde2=(-.80, 1.22, 0, 14, 'stand'), kassierer=(.80, .05, .565, -90, 'sit'), leiter=(1.12, -.98, 0, -52, 'stand'), regal=(-2.62, 6.1, 0, 0, 'stand'))
CAMS = dict(totale=((-.42, -3.55, 1.62), (.02, .9, 1.12), 26, 4.0), totale_seite=((-1.9, -3.2, 1.75), (.3, .8, 1.10), 24, 4.0), zwei=((-.02, -2.35, 1.48), (.0, .2, 1.24), 32, 3.2), schlange=((-.10, -1.55, 1.52), (-.80, 1.0, 1.42), 40, 3.2),
    kunde=((.95, -1.42, 1.50), (-.74, -.02, 1.46), 45, 2.6), kunde2=((-.05, -1.05, 1.52), (-.80, 1.22, 1.46), 45, 2.6), kassierer=((-1.00, -1.30, 1.44), (.80, .05, 1.26), 45, 2.6), ueber_kunde=((-1.35, -.62, 1.62), (.80, .05, 1.22), 42, 2.6), leiter=((-.25, -2.95, 1.50), (1.12, -.98, 1.44), 45, 2.6), regal=((-2.40, 3.45, 1.50), (-2.62, 6.1, 1.42), 40, 2.8))
WORDS = 'Nudeln Spaghetti Reis Müsli Haferflocken Mehl Zucker Salz|Tomaten Erbsen Mais Bohnen Linsen Suppe Eintopf Pfirsiche|Kekse Waffeln Schokolade Nüsse Salzstangen Knäcke Zwieback Pralinen|Kaffee Kakao Tee Espresso Kamille Honig Marmelade Nougat|Milch Butter Joghurt Quark Sahne Käse Margarine Pudding|Wasser Limo Apfelsaft Orange Traube Kirsche Schorle Tonic|Waschmittel Spülmittel Seife Shampoo Zahncreme Reiniger Entkalker Tücher|Ketchup Senf Mayo Essig Öl Pesto Chips Popcorn'

def images():
    from PIL import Image, ImageDraw
    os.makedirs(TX, exist_ok=True); p = lambda n: os.path.join(TX, n)
    if os.path.exists(p('packungen.jpg')) and os.path.exists(p('fertig.txt')): return p
    rng = np.random.default_rng(21); w, h = 192, 256; im = Image.new('RGB', (w*8, h*8)); d = ImageDraw.Draw(im, 'RGBA')
    base = [['#c8402e', '#e9c23c', '#2f6db0', '#f0e7d2', '#d88a2a', '#e8e2d0', '#ffffff', '#3b7d5a'], ['#b5271f', '#3f8a46', '#eac531', '#7c3a2a', '#c96b2c', '#e4d3a4', '#94302a', '#f0a64c'], ['#d9a23a', '#8c2f3a', '#4b2a20', '#c57b34', '#2e4f86', '#d6c39a', '#e8d9b0', '#6d2745'], ['#33231d', '#7a4526', '#3f6b3e', '#1f1d20', '#e6d483', '#e7a92f', '#b52d3f', '#5a3020'], ['#e9f1f7', '#f2d65a', '#dfe9f3', '#f5f2ea', '#c9def0', '#f0c04a', '#f6e27a', '#a4613a'], ['#6fb1da', '#d4e157', '#c5d44a', '#f29b30', '#6f3a78', '#a3203a', '#9ccc8a', '#dfe7ea'], ['#2769b8', '#7ac043', '#eac9d3', '#4fa79b', '#e8f0f6', '#f0d233', '#d8502f', '#9cc7e6'], ['#c62f23', '#edc12e', '#f4ecc8', '#7d9a4a', '#dcb53a', '#4e7f3c', '#d5332c', '#f0d04a']]
    rows = [r.split() for r in WORDS.split('|')]; lum = lambda c: .3*c[0]+.59*c[1]+.11*c[2]; hx = lambda s: tuple(int(s[i:i+2], 16) for i in (1, 3, 5))
    for r in range(8):
        for q in range(8):
            x, y = q*w, r*h; c = hx(base[r][q]); d.rectangle((x, y, x+w, y+h), fill=c); a = tuple(int(v*.55) for v in c); l = tuple(min(255, int(v*.4+165)) for v in c); dark = lum(c) < 140; fg = (250, 247, 238) if dark else (40, 34, 38); acc = hx(rng.choice(['#ffffff', '#f3d25a', '#c4302b', '#2f4f7a', '#3e7a4a', '#f08a3c'])); st = int(rng.integers(6)); cx, cy = x+w//2, y+int(h*.62); word = rows[r][q]
            if st == 0: d.ellipse((cx-70, cy-48, cx+70, cy+66), fill=l); [d.ellipse((cx+u-14, cy+v-14, cx+u+14, cy+v+14), fill=acc+(235,)) for u, v in np.clip(rng.normal(size=(9, 2))*[30, 20], -44, 44).astype(int).tolist()]
            elif st == 1: d.polygon([(x+14, y+h-14), (x+w-14, y+h-14), (x+w-14, y+int(h*.46)), (x+14, y+int(h*.66))], fill=a); d.ellipse((cx-44, cy-34, cx+44, cy+54), fill=acc); d.ellipse((cx-30, cy-20, cx+30, cy+40), fill=l)
            elif st == 2: [d.rectangle((x+14, y+int(h*.46)+k*24, x+w-14, y+int(h*.46)+k*24+12), fill=(acc if k % 2 else l)) for k in range(5)]
            elif st == 3: d.rounded_rectangle((x+22, y+int(h*.42), x+w-22, y+h-34), 18, fill=l); [d.arc((cx-60+k*9, cy-44+k*9, cx+60-k*9, cy+62-k*9), 20, 320, fill=a, width=5) for k in range(5)]
            elif st == 4: [d.polygon([(cx, cy+6), (cx+int(76*math.cos(t)), cy+6+int(70*math.sin(t))), (cx+int(76*math.cos(t+.28)), cy+6+int(70*math.sin(t+.28)))], fill=acc) for t in np.arange(0, 6.2, .57)]; d.ellipse((cx-30, cy-24, cx+30, cy+36), fill=l)
            else: d.rectangle((x+14, cy-20, x+w-14, y+h-16), fill=l); [d.ellipse((x+34+k*42-20, cy-6+(k % 2)*22, x+34+k*42+20, cy+34+(k % 2)*22), fill=(acc if k % 2 else a)) for k in range(4)]
            s = int(min(44, 1.7*w*.84/len(word))); f = font(s, 'Carlito' if rng.random() < .6 else 'Caladea', True, rng.random() < .4); ty = y+int(h*.24); by = tuple(int(v*.45+(0 if not dark else 0)) for v in c)
            if rng.random() < .5: d.rounded_rectangle((x+10, ty-28, x+w-10, ty+28), 8, fill=(250, 246, 236)); d.text((cx, ty), word, font=f, fill=by if lum(by) < 120 else (60, 40, 40), anchor='mm')
            else: d.text((cx, ty), word, font=f, fill=fg, anchor='mm')
            d.text((x+16, y+h-13), str(rng.choice(['500 g', '250 g', '1 l', '750 ml', '400 g', '1 kg'])), font=font(16, 'Carlito', True), fill=fg, anchor='lm'); d.rectangle((x, y, x+w, y+7), fill=c); d.rectangle((x, y+h-7, x+w, y+h), fill=c); d.rectangle((x, y, x+7, y+h), fill=c); d.rectangle((x+w-8, y, x+w, y+h), fill=c)
    from PIL import ImageEnhance
    a_ = np.asarray(ImageEnhance.Color(im).enhance(.80)).astype('f4')*.94; Image.fromarray(np.clip(a_, 0, 255).astype('u1')).save(p('packungen.jpg'), quality=92)
    im = Image.new('RGB', (2048, 72), (236, 236, 230)); d = ImageDraw.Draw(im); x = 10                                       # price rail 1.6 m long
    while x < 1940:
        sp = rng.random() < .16; v = f'{int(rng.integers(0, 7))},{rng.choice([19, 29, 49, 59, 79, 89, 95, 99, 25, 39])}'; d.rounded_rectangle((x, 5, x+104, 67), 3, fill=(247, 212, 60) if sp else (253, 253, 250)); d.text((x+100, 40), v, font=font(40, 'Carlito', True), fill=(190, 30, 24) if sp else (28, 28, 30), anchor='rm'); d.text((x+5, 14), str(rng.choice(rows[int(rng.integers(8))])), font=font(14, 'Carlito'), fill=(60, 60, 60), anchor='lm')
        [d.line((x+6+k*3, 50, x+6+k*3, 62), fill=(40, 40, 40), width=int(rng.integers(1, 3))) for k in range(9)]; x += 104+int(rng.choice([8, 14, 40, 60]))
    im.save(p('preise.jpg'), quality=92)
    def sign(n, t, bg, fg, sz=(900, 260), sub='', fs=140):
        im = Image.new('RGB', sz, bg); d = ImageDraw.Draw(im); fs_ = int(min(fs, 1.75*sz[0]*.86/len(t))); d.text((sz[0]/2, sz[1]*(.40 if sub else .5)), t, font=font(fs_, 'Carlito', True), fill=fg, anchor='mm')
        if sub: d.text((sz[0]/2, sz[1]*.80), sub, font=font(int(fs_*.42), 'Carlito'), fill=fg, anchor='mm')
        im.save(p(n+'.jpg'), quality=92)
    g, cr, rd, ye = (44, 92, 66), (250, 247, 238), (186, 40, 32), (247, 212, 60)
    sign('s_obst', 'Obst & Gemüse', g, cr); sign('s_brot', 'Brot & Backwaren', (122, 74, 40), cr); sign('s_kuehl', 'Milch & Käse', (52, 96, 138), cr); sign('s_getr', 'Getränke', g, cr); sign('s_nudeln', 'Nudeln · Reis', g, cr); sign('s_suess', 'Süßes · Kekse', g, cr); sign('s_haush', 'Haushalt', g, cr); sign('s_angebot', 'Angebot', rd, cr, (600, 420), 'der Woche', 150); sign('s_geschl', 'Kasse geschlossen', (240, 238, 230), rd, (700, 220), 'Bitte nutzen Sie Kasse 2'); sign('s_trenner', 'Nächster Kunde', g, cr, (900, 110), fs=92); sign('s_karte', 'Kartenzahlung möglich', (240, 240, 236), (40, 60, 90), (600, 260), 'ab 1 Cent')
    for i in (1, 2, 3): sign(f's_k{i}', str(i), (252, 250, 240) if i == 2 else (120, 124, 122), g if i == 2 else (60, 62, 62), (300, 300), fs=260)
    for i, (t, s, c, f) in enumerate((('0,99', 'Äpfel, 1 kg', ye, (30, 30, 30)), ('1,49', 'Tomaten, 500 g', ye, (30, 30, 30)), ('2,22', 'Kaffee, 500 g', rd, cr), ('Frisch', 'aus der Region', g, cr))): sign(f'plakat{i}', t, c, f, (600, 800), s, 250)
    im = Image.new('RGB', (640, 420), (236, 240, 242)); d = ImageDraw.Draw(im); d.rectangle((0, 0, 640, 50), fill=(44, 92, 66)); d.text((16, 26), 'Kasse 2', font=font(30, 'Carlito', True), fill=cr, anchor='lm')
    for i, (a, b_) in enumerate((('Milch 1 l', '1,19'), ('Äpfel 1 kg', '2,49'), ('Nudeln 500 g', '0,99'), ('Tomaten', '1,79'), ('Brot', '2,95'), ('Butter', '2,29'))): d.text((20, 78+i*36), a, font=font(27, 'Carlito'), fill=(40, 40, 44)); d.text((390, 78+i*36), b_, font=font(27, 'Carlito'), fill=(40, 40, 44), anchor='ra')
    d.rectangle((16, 318, 396, 404), fill=(30, 40, 46)); d.text((30, 361), 'Summe', font=font(34, 'Carlito'), fill=cr, anchor='lm'); d.text((384, 361), '11,70 €', font=font(46, 'Carlito', True), fill=ye, anchor='rm'); [d.rounded_rectangle((416+(i % 3)*72, 70+(i//3)*84, 480+(i % 3)*72, 146+(i//3)*84), 6, fill=[(86, 124, 152), (196, 120, 60), (120, 148, 92), (168, 84, 74)][(i*3) % 4]) for i in range(12)]; im.save(p('kasse.png'))
    im = Image.new('RGB', (480, 200), (16, 34, 44)); d = ImageDraw.Draw(im); d.text((24, 44), 'Zu zahlen', font=font(44, 'Carlito'), fill=(170, 214, 226), anchor='lm'); d.text((456, 128), '11,70 €', font=font(108, 'Carlito', True), fill=(232, 246, 250), anchor='rm'); im.save(p('kundenanzeige.png'))
    im = Image.new('RGB', (300, 200), (220, 232, 226)); d = ImageDraw.Draw(im); d.text((150, 60), '11,70 €', font=font(58, 'Carlito', True), fill=(20, 40, 40), anchor='mm'); d.text((150, 130), 'Karte vorhalten', font=font(36, 'Carlito'), fill=(20, 40, 40), anchor='mm'); im.save(p('terminal.png'))
    im = Image.new('RGB', (560, 760)); d = ImageDraw.Draw(im)                                                               # magazine covers, 2 x 2
    for i, (t, c, c2) in enumerate((('Garten', '#7da05a', '#e8d9a0'), ('Kochen', '#c8643a', '#f0e2c0'), ('Reisen', '#4a86b4', '#f2d08a'), ('Rätsel', '#d8b83c', '#7a3040'))): x, y = (i % 2)*280, (i//2)*380; d.rectangle((x, y, x+280, y+380), fill=hx(c)); d.ellipse((x+60, y+130, x+220, y+290), fill=hx(c2)); d.rectangle((x, y+300, x+280, y+380), fill=tuple(int(v*.6) for v in hx(c))); d.text((x+140, y+58), t, font=font(76, 'Caladea', True), fill=(255, 255, 255), anchor='mm'); d.text((x+140, y+342), ['Beete im Frühling', '30 schnelle Rezepte', 'Wandern am See', '99 neue Aufgaben'][i], font=font(26, 'Carlito', True), fill=(255, 255, 255), anchor='mm')
    im.save(p('hefte.jpg'), quality=90); open(p('fertig.txt'), 'w').write('ok'); return p

def floor_mat():
    """polished vinyl / terrazzo tiles 60 cm with scuffs and trolley marks"""
    m, n = new_mat('k_marktboden'); uv = uvn(n); ps = posn(n); br = n('ShaderNodeTexBrick', dict(offset=0), Vector=uv, Scale=1.0, Mortar_Size=.0018, Mortar_Smooth=.2, Brick_Width=.6, Row_Height=.6); n.set(br, 'Color1', srgb('#bdb6a8')); n.set(br, 'Color2', srgb('#aaa396')); n.set(br, 'Mortar', srgb('#5b554c'))
    vo = n('ShaderNodeTexVoronoi', None, Vector=uv, Scale=130); sp = n('ShaderNodeSeparateColor', None, _0=vo.outputs[1]); c = n.mix(n.m('MULTIPLY', n.m('GREATER_THAN', sp.outputs[0], .72), .16), br, n.rgb(srgb('#7d766b'))); c = n.mix(n.m('MULTIPLY', n.m('GREATER_THAN', sp.outputs[1], .82), .18), c, n.rgb(srgb('#e9e4d8')))
    dirt = n.ramp(n.noise(ps, 1.3, 6, .68), .42, .75); c = n.mix(n.m('MULTIPLY', dirt, .34), c, n.mix(1, c, (.62, .57, .50), 'MULTIPLY')); sc = n.ramp(n.noise(n.scale(ps, (11, 1.2, 1)), 1.6, 5, .75), .66, .72); c = n.mix(n.m('MULTIPLY', sc, .35), c, n.rgb(srgb('#6b645a')))
    r = n.m('ADD', n.ramp(n.noise(ps, 3.2, 6, .7), .3, .72, .07, .24), n.m('MULTIPLY', dirt, .12)); finish(n, P(n, Base_Color=c, Roughness=r, Normal=n.bump(n.m('ADD', n.m('MULTIPLY', br.outputs[1], -.5), n.m('MULTIPLY', n.noise(uv, 1.4, 2), .5)), .0014, .35))); return m
def materials(day):
    M = world.make_materials('day'); p = images(); M['floor'] = floor_mat(); M['pack'] = picture('pack', p('packungen.jpg'), .36); M['packg'] = picture('packg', p('packungen.jpg'), .16); M['preise'] = picture('preise', p('preise.jpg'), .35, ext='REPEAT'); M['hefte'] = picture('hefte', p('hefte.jpg'), .22)
    for k in ('s_obst', 's_brot', 's_kuehl', 's_getr', 's_nudeln', 's_suess', 's_haush', 's_angebot', 's_geschl', 's_trenner', 's_karte', 'plakat0', 'plakat1', 'plakat2', 'plakat3'): M[k] = picture(k, p(k+'.jpg'), .4)
    for i in (1, 2, 3): M[f's_k{i}'] = picture(f's_k{i}', p(f's_k{i}.jpg'), .4, 1.6 if i == 2 else 0)
    for k, e in (('kasse', 1.0), ('kundenanzeige', 1.3), ('terminal', .8)): M['b_'+k] = picture('b_'+k, p(k+'.png'), .15, e)
    m, n = new_mat('k_akustik'); v = n.scale(uvn(n), 1/3.75); c = n.mix(1, n.img('OfficeCeiling001_1K-JPG_Color.jpg' if not os.path.exists(os.path.join(ASSETS, 'supermarkt', 'OfficeCeiling001_1K-JPG_Color.jpg')) else os.path.join(ASSETS, 'supermarkt', 'OfficeCeiling001_1K-JPG_Color.jpg'), v), (.80, .79, .75), 'MULTIPLY'); c = n.mix(n.ramp(n.noise(posn(n), .8, 5), .5, .75, 0, .3), c, n.mix(1, c, (.8, .74, .62), 'MULTIPLY')); finish(n, P(n, Base_Color=c, Roughness=.9, Normal=n.nmap(os.path.join(ASSETS, 'supermarkt', 'OfficeCeiling001_1K-JPG_NormalGL.jpg'), v, .8))); M['ceil'] = m
    M['clear'] = clear('clear'); M['pane'] = clear('pane', (.95, .97, .96), .01, 1.1); M['pet'] = clear('pet', (.82, .92, .97)); M['green_glass'] = clear('green_glass', (.18, .34, .16)); M['brown_glass'] = clear('brown_glass', (.34, .16, .05)); M['film'] = clear('film', (.96, .97, .97), .10, 2.6)
    M['steel'] = metal('steel', srgb('#c9c9c6'), .18); M['inox'] = metal('inox', srgb('#c0c1bf'), .30, brushed=.35, dirt=.05); M['chrome'] = metal('chrome2', srgb('#d6d6d6'), .12); M['shelf'] = plain('regalweiss', srgb('#dcdad2'), .38, .3); M['shelf_d'] = plain('regalgrau', srgb('#77797a'), .45, .3); M['white'] = plain('weiss', srgb('#ebe9e2'), .35, .15); M['black'] = plain('schwarz', srgb('#19191b'), .38, .2); M['grey'] = plain('grau', srgb('#8b8f90'), .4, .3); M['goods'] = plain('ware', srgb('#ffffff'), .42, .2); M['skin_f'] = plain('schale', srgb('#ffffff'), .24, .5); M['bread'] = plain('brot', srgb('#ffffff'), .7, .7)
    M['body'] = lacquer('kassenkorpus', srgb('#d9d6cc'), .3, .3); M['green'] = lacquer('gruen', srgb('#2f5f46'), .34, .25); M['oak'] = wood('eiche', srgb('#a97f53'), 1.8, .4); M['wall'] = plaster('wand', srgb('#e4e0d4'), .5); M['tile'] = tiles('fliesen', srgb('#e2e3dd'), .2, .1); M['bumper'] = plain('stossleiste', srgb('#3a3c3d'), .55, .3)
    m, n = new_mat('k_band'); ps = posn(n); t = n.noise(ps, 5, 6, .7); finish(n, P(n, Base_Color=n.mix(n.ramp(t, .4, .75), srgb('#1b1c1d'), srgb('#3b3a38')), Roughness=n.ramp(t, .3, .7, .38, .60), Normal=n.bump(n.noise(uvn(n), 900, 2), .0003, .4))); M['belt'] = m
    M['lamp'] = world_emit('leuchte', wb(4300, 4300), 7); M['cold'] = world_emit('kuehllicht', wb(5600, 4300), 7); M['warm'] = world_emit('brotlicht', wb(3000, 4300), 8); M['shade'] = M['green']; M['leaf'] = plain('blatt', srgb('#5d8a35'), .45, .5); M['red_e'] = plain('rot', srgb('#b3281f'), .35, .15); return M

# ------------------------------------------------------------------ goods: every product is one small mesh, scattered as instances
def _face(b, p, mat, cell): sticker(b, p, mat, cell, AN)
def _side(cell): ix, iy = cell % 8, 7-cell//8; return ((ix+.02)/8, (iy+.012)/8)
def p_box(b, M, w, d, h, cell, mat='pack', bev=.0015):
    u = [_side(cell)]*4; x, y = w/2, d/2; _face(b, [(-x, -y, 0), (x, -y, 0), (x, -y, h), (-x, -y, h)], M[mat], cell); _face(b, [(x, y, 0), (-x, y, 0), (-x, y, h), (x, y, h)], M[mat], cell)
    for q in ([(x, -y, 0), (x, y, 0), (x, y, h), (x, -y, h)], [(-x, y, 0), (-x, -y, 0), (-x, -y, h), (-x, y, h)], [(-x, -y, h), (x, -y, h), (x, y, h), (-x, y, h)]): b.quad(q, M[mat], u)
def p_can(b, M, r, h, cell): b.lathe([(r*.93, .001), (r, .003), (r, .006), (r*.975, .008), (r*.975, h-.008), (r, h-.006), (r, h-.002), (r*.95, h), (r*.93, h-.004), (.001, h-.004)], (0, 0, 0), M['steel'], 20); wrap(b, (0, 0, 0), r*.982, .009, h-.009, M['packg'], cell, AN, reps=3 if h/r > 2 else 2, seg=24)
def p_bottle(b, M, r, h, cell, glass, cap, liquid=None, **k): bottle(b, (0, 0, 0), r, h, glass, cap, None, liquid=liquid, **k); wrap(b, (0, 0, 0), r*1.01, h*.20, h*.52, M['packg'], cell, AN, reps=3, seg=24)
def p_jar(b, M, r, h, cell, fill, lid): jar(b, (0, 0, 0), r, h, M['clear'], fill, lid, .98); wrap(b, (0, 0, 0), r*1.01, h*.18, h*.68, M['packg'], cell, AN, reps=3, seg=24)
def p_bag(b, M, w, d, h, cell, seed=0):
    u, v = np.linspace(-1, 1, 13), np.linspace(-1, 1, 15); U, V = np.meshgrid(u, v, indexing='ij'); e = np.sqrt(np.clip((1-np.abs(U)**2.6)*(1-np.abs(V)**6), 0, 1)); wr = 1+.10*np.sin(U*7+V*5+seed)*np.abs(V)+.05*np.sin(V*13+seed*3); X = U*w/2*(1-.06*(1-V**2)*np.abs(U)); ix, iy = cell % 8, 7-cell//8
    for s in (-1, 1): Q = np.stack([X, s*e*d/2*wr, (V+1)*h/2], -1); uu = np.stack([(ix+.02+.96*((U*-s if s > 0 else U)+1)/2)/8, (iy+.01+.98*(V+1)/2)/8], -1); b.grid(Q, M['packg'], uu, flip=s > 0)
def p_carton(b, M, w, h, cell):
    p_box(b, M, w, w, h*.82, cell); x = w/2; u = [_side(cell)]*4; z0, z1 = h*.82, h*.95; m = M['pack']; b.quad([(-x, -x, z0), (x, -x, z0), (x, -.002, z1), (-x, -.002, z1)], m, u); b.quad([(x, x, z0), (-x, x, z0), (-x, .002, z1), (x, .002, z1)], m, u)
    for s in (-1, 1): b.quad([(s*x, -x, z0), (s*x, x, z0), (s*x, .0, z1), (s*x, .0, z1-.0001)][::s], m, u)
    b.box((0, 0, h*.975), (w, .004, h*.05), M['white'], bevel=.001); b.lathe([(.013, 0), (.013, .012), (.001, .013)], (0, -w*.27, h*.885), M['red_e'] if cell % 2 else M['green'], 12)
def p_deter(b, M, w, d, h, cell, cap):
    a = np.linspace(0, 2*np.pi, 25); z = np.array([0, .01, .1, .55, .70, .80, .84])*h; k = np.array([.90, 1, 1, .97, .80, .42, .36]); g = np.array([[(w/2*q*np.sign(math.cos(t))*abs(math.cos(t))**.7, d/2*max(q, .5)*np.sign(math.sin(t))*abs(math.sin(t))**.7, zz) for zz, q in zip(z, k)] for t in a]); b.grid(g, M['packg'], np.broadcast_to(np.array(_side(cell)), (25, 7, 2)), flip=False); b.lathe([(w*.20, h*.83), (w*.19, h), (.001, h*1.005)], (0, 0, 0), cap, 14)
    x = w*.40; y = d/2+.0012; _face(b, [(-x, -y, h*.10), (x, -y, h*.10), (x*.96, -y, h*.56), (-x*.96, -y, h*.56)], M['packg'], cell)
def products(M):
    """-> (collection, table {category: [(index, width, depth, height)]})"""
    c = bpy.data.collections.new('k_produkte'); T_ = {}; k = [0]
    def add(cat, w, d, h, fn):
        b = MB(k[0]); fn(b); o = b.obj('p%03d' % k[0], c); T_.setdefault(cat, []).append((k[0], w, d, h)); k[0] += 1
    B = lambda cat, w, d, h, cell, **q: add(cat, w, d, h, lambda b: p_box(b, M, w, d, h, cell, **q)); C = lambda cat, r, h, cell: add(cat, 2*r, 2*r, h, lambda b: p_can(b, M, r, h, cell)); J = lambda cat, r, h, cell, f, l: add(cat, 2*r, 2*r, h, lambda b: p_jar(b, M, r, h, cell, f, l)); G = lambda cat, w, d, h, cell: add(cat, w, d*.8, h, lambda b: p_bag(b, M, w, d, h, cell, cell)); F = lambda cat, r, h, cell, g, cap, **q: add(cat, 2*r, 2*r, h, lambda b: p_bottle(b, M, r, h, cell, g, cap, **q))
    gl = lambda n, h_, r=.3: plain('f_'+n, srgb(h_), r, .3); red, org, dkr, gre, yel, brn = gl('rot', '#a02a1c'), gl('orange', '#d98324'), gl('dunkel', '#4a1220'), gl('gruen', '#7d8a3a'), gl('gelb', '#dcb347'), gl('braun', '#3a1f12')
    B('trocken', .10, .05, .19, 0); G('trocken', .13, .06, .22, 1); B('trocken', .14, .055, .20, 2); B('trocken', .19, .065, .28, 3); B('trocken', .13, .07, .20, 4); B('trocken', .095, .065, .16, 5); B('trocken', .10, .065, .15, 6); C('trocken', .042, .14, 7); G('trocken', .15, .07, .24, 3)
    for i in range(8): C('dosen', (.037, .0375, .042, .037, .037, .05, .05, .037)[i], (.108, .108, .118, .075, .11, .115, .13, .11)[i], 8+i)
    J('dosen', .038, .13, 9, gre, M['steel']); J('dosen', .04, .14, 8, red, M['steel']); J('dosen', .036, .12, 15, org, M['red_e'])
    B('suess', .19, .05, .12, 16); G('suess', .16, .07, .22, 17); B('suess', .10, .012, .19, 18); G('suess', .14, .06, .20, 19); B('suess', .09, .05, .21, 20); B('suess', .16, .07, .13, 21); B('suess', .12, .07, .15, 22); B('suess', .20, .035, .14, 23); G('suess', .20, .10, .29, 62); G('suess', .19, .10, .28, 63); G('suess', .18, .09, .26, 20)
    G('warm', .11, .075, .20, 24); C('warm', .045, .14, 25); B('warm', .13, .07, .12, 26); G('warm', .11, .07, .19, 27); B('warm', .13, .07, .12, 28); J('warm', .038, .11, 29, yel, M['steel']); J('warm', .038, .115, 30, dkr, M['red_e']); J('warm', .042, .12, 31, brn, M['white'])
    add('kuehl', .072, .072, .23, lambda b: p_carton(b, M, .072, .235, 32)); add('kuehl', .072, .072, .20, lambda b: p_carton(b, M, .072, .20, 36)); B('kuehl', .10, .065, .045, 33); C('kuehl', .045, .085, 34); C('kuehl', .05, .07, 35); B('kuehl', .15, .09, .05, 37); B('kuehl', .13, .09, .06, 38); C('kuehl', .042, .08, 39); B('kuehl', .16, .03, .12, 37); add('kuehl', .072, .072, .23, lambda b: p_carton(b, M, .072, .235, 34))
    F('getr', .043, .31, 40, M['pet'], M['white'], shoulder=.66, neck=.38); F('getr', .043, .31, 41, M['pet'], M['green'], liquid=gre, shoulder=.66, neck=.38); add('getr', .09, .062, .235, lambda b: p_box(b, M, .09, .062, .235, 42)); add('getr', .09, .062, .235, lambda b: p_box(b, M, .09, .062, .235, 43)); F('getr', .038, .30, 44, M['green_glass'], M['red_e']); F('getr', .036, .28, 45, M['clear'], M['red_e'], liquid=dkr); F('getr', .043, .31, 46, M['pet'], M['red_e'], liquid=yel, shoulder=.66, neck=.38); F('getr', .034, .24, 47, M['brown_glass'], M['steel']); F('getr', .043, .32, 40, M['pet'], M['green'], shoulder=.66, neck=.38)
    B('haush', .20, .09, .27, 48); D = lambda w, d, h, cell, cap: add('haush', w, d, h, lambda b: p_deter(b, M, w, d, h, cell, cap)); D(.085, .05, .24, 49, M['red_e']); B('haush', .09, .04, .06, 50); D(.075, .045, .20, 51, M['white']); B('haush', .17, .04, .045, 52); D(.10, .06, .27, 53, M['red_e']); D(.09, .055, .22, 54, M['white']); B('haush', .23, .11, .12, 55); D(.13, .08, .28, 48, M['white'])
    D2 = lambda w, d, h, cell, cap: add('sauce', w, d, h, lambda b: p_deter(b, M, w, d, h, cell, cap)); D2(.075, .05, .21, 56, M['white']); J('sauce', .034, .10, 57, yel, M['red_e']); D2(.075, .05, .19, 58, M['white']); F('sauce', .032, .26, 59, M['green_glass'], M['black']); F('sauce', .035, .27, 60, M['clear'], M['green'], liquid=yel); J('sauce', .035, .10, 61, gre, M['green'])
    B('impuls', .035, .012, .10, 18); B('impuls', .05, .03, .08, 23); B('impuls', .04, .015, .07, 41); G('impuls', .09, .03, .14, 63); B('impuls', .07, .02, .035, 16); G('impuls', .10, .035, .15, 19); return c, T_
class Goods:
    def __init__(self, M, seed=5): self.c, self.t = products(M); self.p, self.r, self.s, self.i = [], [], [], []; self.rng = np.random.default_rng(seed)
    def put(self, i, pos, rot=0.0, s=1.0, tilt=(0, 0)): self.p.append(tuple(pos)); self.r.append((*tilt, rot)); self.s.append((s, s, s)); self.i.append(i)
    def fill(self, F, u0, u1, v, w_front, depth, gap, cats, dens=.96, face=(2, 6)):
        """one shelf board: F = wall Frame, products stand from w_front (front edge) backwards"""
        rng = self.rng; rz = math.atan2(F.n[1], F.n[0])+math.pi/2; u = u0+.01; cats = [cats] if isinstance(cats, str) else cats
        while u < u1-.05:
            L_ = [q for q in self.t[cats[rng.integers(len(cats))]] if q[3] < gap-.02]
            if not L_: break
            i, w, d, h = L_[rng.integers(len(L_))]; n = max(1, int(rng.integers(*face)*(.09/w)**.5)); lay = max(1, min(4 if h < .07 else 2, int((gap-.03)/h))) if h < .14 else 1; s = rng.uniform(.96, 1.05)
            for _ in range(n):
                if u+w > u1: break
                if rng.random() < dens:
                    back = d*rng.integers(1, 3) if rng.random() < .10 else 0; jr = rng.normal()*.05
                    for k in range(2 if d < depth/2 else 1):
                        for j in range(lay if rng.random() > .12 else max(1, lay-1)): self.put(i, F.at(u+w*s/2+rng.normal()*.0015, v+j*h*s, w_front-.012-d*s/2-back-k*(d*s+.004)+rng.normal()*.004), rz+jr+rng.normal()*.03, s)
                u += w*s+.003+abs(rng.normal())*.002
            u += rng.uniform(.004, .02)
    def obj(self, col): return world.scatter('ware', col, self.p, self.r, self.s, self.i, self.c)
def shelf_board(F, u0, u1, v, d, M, rng, mat='shelf', rail=True):
    F.box(u0, u1, v-.028, v, .02, d, M[mat], .003)
    if rail:
        F.box(u0, u1, v-.042, v+.006, d, d+.010, M['grey'], .002); a = F.at(u0, v-.040, d+.0108); r = np.cross([0, 0, 1], F.n); s = np.sign(r @ F.ex); L = u1-u0; o = rng.random(); p0 = F.at(u0 if s > 0 else u1, v-.040, d+.0108); q = r; F.b.quad([p0, p0+q*L, p0+q*L+[0, 0, .044], p0+[0, 0, .044]], M['preise'], [(o, 0), (o+L/1.6, 0), (o+L/1.6, 1), (o, 1)])
def shelving(F, G, M, u0, u1, cats, levels=(.17, .55, .90, 1.24, 1.57), top=1.98, d=.44, bay=1.25, dens=.96):
    """steel shelf bays along a frame"""
    n = max(1, round((u1-u0)/bay)); L = (u1-u0)/n; F.box(u0, u1, 0, .14, .0, d-.02, M['shelf_d'], .004); F.box(u0, u1, .1, top, .0, .015, M['shelf'], .002)
    for i in range(n+1): F.box(u0+i*L-.012, u0+i*L+.012, 0, top+.02, .0, .05, M['shelf_d'], .003)
    for i in range(n):
        a, c = u0+i*L+.012, u0+(i+1)*L-.012; ct = cats[i % len(cats)]
        for j, v in enumerate(levels): dj = d if j == 0 else d-.05; shelf_board(F, a, c, v, dj, M, G.rng); G.fill(F, a, c, v, dj, dj-.04, (levels[j+1] if j+1 < len(levels) else top+.22)-v-.03, ct, dens)
def fruit(M, col):
    c = bpy.data.collections.new('k_obst'); g = lambda h_, k=1.0: np.array(srgb(h_)[:3])*k
    def ball(n, r, h, colr, dent=.12):
        b = MB(n); t = np.linspace(0, np.pi, 12); b.lathe([(max(.0008, r*math.sin(a)), h/2-h/2*math.cos(a)*(1-dent*(math.sin(a) < .5)*.8)) for a in t], (0, 0, 0), M['skin_f'], 16, glow=colr); b.tube([(0, 0, h*.86), (.002, 0, h*1.06)], .0012, M['bark'], 5); b.obj('o%02d' % n, c)
    ball(0, .038, .068, g('#a8281e')); ball(1, .037, .066, g('#8ea63a')); ball(2, .036, .070, g('#dc7a1a'), .04); ball(3, .031, .050, g('#c22a1a'), .10); ball(4, .036, .088, g('#e2bd2c'), .02); ball(5, .042, .060, g('#5a3a5c'), .05)
    b = MB(6); b.tube(spline([(-.08, 0, .03), (-.045, .012, .022), (0, .02, .020), (.05, .012, .024), (.085, -.004, .034)], 14), [.006, .013, .017, .0185, .019, .019, .019, .019, .0185, .018, .016, .012, .008, .005], M['skin_f'], 8, glow=g('#e0b52a')); b.obj('o06', c)
    b = MB(7); b.tube(spline([(-.15, 0, .024), (-.05, .008, .024), (.05, .01, .024), (.15, 0, .024)], 16), np.array([.010, .019, .022, .023, .024, .024, .024, .024, .024, .024, .024, .023, .023, .021, .017, .008]), M['skin_f'], 10, glow=g('#2f5a22')); b.obj('o07', c)
    b = MB(8); rng = np.random.default_rng(3)                                                                                 # lettuce
    for k in range(26):
        a = k*2.4; r = .02+.075*(k/26); U, V = np.meshgrid(np.linspace(0, 1, 6), np.linspace(-1, 1, 7), indexing='ij'); w = .055*np.sin(np.pi*(.15+.75*U))*(1+.1*np.sin(V*9+k)); X = r*.5+U*.055*(.5+k/26); Z = .015+U*(.115-.06*k/26)+.008*np.sin(V*8+k)*U; b.grid(np.stack([X*np.cos(a)-V*w*np.sin(a), X*np.sin(a)+V*w*np.cos(a), Z], -1), M['leaf'], None)
    b.obj('o08', c); b = MB(9); b.lathe([(.001, 0), (.026, .004), (.038, .03), (.040, .055), (.034, .078), (.016, .082), (.001, .074)], (0, 0, 0), M['skin_f'], 14, glow=g('#c43a1c')); b.tube([(0, 0, .076), (.004, 0, .100)], [.007, .005], M['leaf'], 7); b.obj('o09', c)
    b = MB(10); b.tube(np.stack([np.linspace(0, .17, 8), 0*np.arange(8), .016+0*np.arange(8)], 1), np.linspace(.017, .005, 8), M['skin_f'], 8, glow=g('#d0661a')); b.obj('o10', c); return c

def cart(b, M):
    """shopping trolley, handle towards -Y"""
    C = M['chrome']; q = lambda t, z: (.20+.055*t, z); top, bot, y0, y1 = .98, .52, -.40, .42
    for s in (-1, 1): b.tube(spline([(s*.23, y0-.02, .13), (s*.24, y0+.06, .40), (s*.25, y0-.06, .92), (s*.25, y0-.12, 1.02)], 14), .011, C, 8); b.tube([(s*.23, y0-.02, .13), (s*.21, .48, .16)], .011, C, 8); b.tube([(s*.25, y0, top), (s*.21, y1, top-.05)], .006, C, 7); b.tube([(s*.21, y0, bot+.03), (s*.18, y1, bot+.10)], .005, C, 7)
    b.tube([(-.26, y0-.12, 1.02), (.26, y0-.12, 1.02)], .014, M['green'], 10); b.tube([(-.25, y0, top), (.25, y0, top)], .006, C, 7); b.tube([(-.21, y1, top-.05), (.21, y1, top-.05)], .006, C, 7)
    for t in np.linspace(0, 1, 15):
        y = y0+(y1-y0)*t; wt, wb_ = .25-.04*t, .21-.03*t; zt, zb = top-.05*t, bot+.03+.07*t
        for s in (-1, 1): b.tube([(s*wt, y, zt), (s*wb_, y, zb)], .0022, C, 5, caps=False)
        b.tube([(-wb_, y, zb), (wb_, y, zb)], .0022, C, 5, caps=False)
    for z in np.linspace(.16, .9, 5):
        for s in (-1, 1): b.tube([(s*(.21+.04*z), y0, bot+.03+(top-bot-.03)*z), (s*(.18+.03*z), y1, bot+.10+(top-.05-bot-.10)*z)], .0026, C, 5, caps=False)
    for x in np.linspace(-1, 1, 11): b.tube([(x*.18, y1, bot+.10), (x*.21, y1, top-.05)], .0022, C, 5, caps=False); b.tube([(x*.21, y0, bot+.03), (x*.25, y0, top)], .0022, C, 5, caps=False); b.tube([(x*.21, y0, bot+.03), (x*.18, y1, bot+.10)], .0022, C, 5, caps=False)
    for x, y in ((-.23, y0-.02), (.23, y0-.02), (-.21, .46), (.21, .46)): b.lathe([(.001, -.013), (.048, -.013), (.052, 0), (.048, .013), (.001, .013)], (x, y, .052), M['rubber'], 16, 0) if False else b.tube([(x-.013, y, .052), (x+.013, y, .052)], .052, M['rubber'], 16); b.box((x, y, .105), (.032, .05, .05), C, bevel=.006)

def checkout(M):
    """till desk: belt from y=2.55 (queue) to y=.32, scanner at y 0, packing trough to y=-1.15.  Customer side -X, cashier side +X."""
    b = MB(50); Z = .86; x0, x1 = -.36, .30
    b.box(((x0+x1)/2, 1.43, .43), (x1-x0-.04, 2.24, .80), M['body'], bevel=.006); b.box(((x0+x1)/2, 1.43, .06), (x1-x0-.10, 2.20, .12), M['black'], bevel=.004); b.box(((x0+x1)/2-.02, -.10, .42), (x1-x0-.06, .80, .78), M['body'], bevel=.006); b.box(((x0+x1)/2, -.82, .36), (x1-x0-.04, .66, .66), M['body'], bevel=.006); b.box(((x0+x1)/2, -.45, .05), (x1-x0-.1, 1.36, .10), M['black'], bevel=.004)
    for y0, y1, z in ((.31, 2.55, Z-.10), (-.48, .31, Z-.10), (-1.15, -.48, .60)): b.box((x0+.012, (y0+y1)/2, z), (.03, y1-y0-.004, .085), M['bumper'], bevel=.012); b.box((x0+.008, (y0+y1)/2, .20), (.026, y1-y0-.004, .06), M['bumper'], bevel=.010)
    for y in (.95, 1.65): b.box((x0+.018, y, .46), (.006, .006, .44), M['grey'], bevel=.001)
    b.box((x0+.03, 1.43, Z+.005), (.06, 2.26, .05), M['inox'], bevel=.008); b.box((x1-.03, 1.43, Z+.005), (.06, 2.26, .05), M['inox'], bevel=.008); y = np.linspace(.30, 2.56, 40); r = .028; b.box(((x0+x1)/2, 1.43, Z-.02), (x1-x0-.13, 2.20, .05), M['belt'], bevel=.022); b.box(((x0+x1)/2, .318, Z+.002), (x1-x0-.12, .035, .010), M['inox'], bevel=.003)
    b.box(((x0+x1)/2, -.085, Z-.004), (x1-x0, .77, .030), M['inox'], bevel=.006); b.box((-.02, .06, Z+.0125), (.30, .34, .005), M['steel'], bevel=.002); b.box((-.02, .06, Z+.0155), (.16, .16, .002), M['black'], bevel=.0006); [b.box((-.02+a, .06+c, Z+.0168), (.13 if a == 0 else .004, .004 if a == 0 else .13, .0006), M['red_e'], Rz(.785), .0002) for a, c in ((0, 0), (.0001, 0))]
    b.box((-.02, .235, Z+.10), (.30, .035, .18), M['black'], bevel=.008); b.box((-.02, .2155, Z+.10), (.22, .002, .12), M['b_terminal'] if False else M['shelf_d'], bevel=.001)
    tr = [((x0+.04, -.48, Z-.02), (x1-.04, -.48, Z-.02), (x1-.04, -.66, .70), (x0+.04, -.66, .70)), ((x0+.04, -.66, .70), (x1-.04, -.66, .70), (x1-.04, -1.13, .685), (x0+.04, -1.13, .685))]; [b.quad(q[::-1], M['inox']) for q in tr]
    for x in (x0+.02, x1-.02): b.box((x, -.82, .72), (.04, .68, .10), M['inox'], bevel=.008)
    b.box(((x0+x1)/2, -1.14, .72), (x1-x0, .035, .10), M['inox'], bevel=.008)
    b.tube([(x0+.055, -.48, Z+.01), (x0+.055, -.48, 1.02), (x0+.055, .22, 1.02), (x0+.055, .22, Z+.01)], .010, M['chrome'], 9)                         # rail
    desk = b.obj('kassentisch', bpy.context.scene.collection); b = MB(51)
    b.box((.20, -.36, Z+.055), (.17, .20, .09), M['black'], bevel=.010); b.box((.20, -.36, Z+.104), (.09, .012, .006), M['shelf_d'], bevel=.001); U = np.linspace(0, 1, 9); b.grid(np.array([[(.20+s*.036, -.36-.055*u**1.4, Z+.106+.055*u-.05*u**2.6) for u in U] for s in (-1, 1)]), M['white'])   # receipt printer with bon
    b.tube([(.10, .27, Z), (.10, .27, 1.30)], .014, M['black'], 10); Rm = Rz(math.pi/2-.35) @ Rx(-.12); c0 = np.array([.12, .24, 1.33]); b.box(c0, (.34, .022, .24), M['black'], Rm, .008); q = [c0+Rm @ np.array(v) for v in ((-.155, -.0125, -.105), (.155, -.0125, -.105), (.155, -.0125, .105), (-.155, -.0125, .105))]; b.quad(q, M['b_kasse'], [(0, 0), (1, 0), (1, 1), (0, 1)])
    Rk = Rz(-math.pi/2+.25) @ Rx(-.10); c1 = np.array([.06, .30, 1.36]); b.box(c1, (.22, .02, .10), M['black'], Rk, .006); q = [c1+Rk @ np.array(v) for v in ((-.10, -.0112, -.042), (.10, -.0112, -.042), (.10, -.0112, .042), (-.10, -.0112, .042))]; b.quad(q, M['b_kundenanzeige'], [(0, 0), (1, 0), (1, 1), (0, 1)])
    b.box((.41, -.36, .775), (.22, .36, .09), M['shelf_d'], bevel=.006); b.box((.522, -.36, .775), (.006, .34, .07), M['grey'], bevel=.002); b.lathe([(.001, .004), (.009, .003), (.010, 0)], (.52, -.36, .775), M['steel'], 12)                       # cash drawer beside the knees
    b.tube([(x0+.10, -.22, Z), (x0+.10, -.22, 1.015)], .012, M['black'], 10); b.lathe([(.001, .008), (.045, .006), (.05, 0)], (x0+.10, -.22, Z+.011), M['black'], 18)          # card reader on a stalk
    Rc = Rz(-math.pi/2+.10) @ Rx(-.95); c2 = np.array([x0+.075, -.22, 1.045]); L = lambda *v: c2+Rc @ np.array(v); b.box(c2, (.082, .032, .175), M['black'], Rc, .012); q = [L(*v) for v in ((-.031, -.0165, .025), (.031, -.0165, .025), (.031, -.0165, .070), (-.031, -.0165, .070))]; b.quad(q, M['b_terminal'], [(0, 0), (1, 0), (1, 1), (0, 1)])
    for i in range(12): cx, cy = (i % 3-1)*.0195, .005-(i//3)*.0175; b.box(L(cx, -.0175, cy), (.0150, .005, .0125), M['grey'] if i not in (9, 11) else (M['red_e'] if i == 9 else M['green']), Rc, .002)
    equip = b.obj('kassentechnik', bpy.context.scene.collection); b = MB(52)                                                # lane sign on a pole
    b.tube([(.255, 2.40, Z), (.255, 2.40, 2.42)], .016, M['grey'], 10); b.box((.255, 2.36, 2.30), (.30, .10, .30), M['white'], bevel=.012); return desk, equip, b
def chair_till(b, M):
    b.lathe([(.001, .03), (.24, .03), (.26, .02), (.26, 0)], (0, 0, 0), M['black'], 28); b.tube([(0, 0, .03), (0, 0, .42)], .024, M['chrome'], 12); pillow(b, M['bumper'], (0, 0, .41), .44, .43, .10); b.box((0, .20, .47), (.05, .02, .22), M['black'], bevel=.006); pillow(b, M['bumper'], (0, .235, .64), .38, .24, .07, Rx(math.pi/2-.08))

def build(variant='tag'):
    import time; t0 = time.time(); day = variant != 'abend'; sc = bpy.context.scene; world._glb.clear(); col = bpy.data.collections.new('SET'); sc.collection.children.link(col); M = materials(day); rng = np.random.default_rng(31); L = {}; ref = 4300; W, D = X1-X0, Y1-Y0; G = Goods(M)
    # shell
    b = MB(1); b.quad([(X0, Y0-3, 0), (X1, Y0-3, 0), (X1, Y1, 0), (X0, Y1, 0)], M['floor'], [(.13, .21), (W+.13, .21), (W+.13, D+3.21), (.13, D+3.21)]); b.obj('boden', col); b = MB(2); b.quad([(X0, Y1, H), (X1, Y1, H), (X1, Y0, H), (X0, Y0, H)], M['ceil'], [(0, 0), (W, 0), (W, D), (0, D)]); b.obj('decke', col)
    b = MB(3); rows = [-4.4, -2.0, .4, 2.8, 5.2]; off = {(1, 6), (3, 2)} if day else {(0, 3), (0, 5), (1, 6), (1, 1), (3, 2), (4, 4), (4, 1), (2, 7), (3, 6)}
    for i, x in enumerate(rows):                                                                                              # ceiling light troughs, a few tubes dead
        for j, y in enumerate(np.arange(Y0+.9, Y1-.6, 1.62)):
            on = (i, j) not in off; b.box((x, y, H-.012), (.30, 1.24, .03), M['white'], bevel=.003); [b.box((x+s*.062, y, H-.030), (.030, 1.16, .012), M['lamp'] if on else M['shelf'], bevel=.004) for s in (-1, 1)]; [b.box((x, y+q, H-.034), (.27, .004, .022), M['chrome'], bevel=.001) for q in np.linspace(-.54, .54, 7)]
        L[f'decke{i}'] = area(col, (x, (Y0+Y1)/2, H-.06), (x, (Y0+Y1)/2, 0), .24, D-1.4, 215 if day else 165, wb(4300, ref), f'decke{i}', False); L[f'decke{i}'].rotation_euler = (0, 0, 0)
    for x, y in ((-3.2, 1.2), (1.6, 4.1), (-.8, 7.5), (4.0, -1.5)): b.lathe([(.001, -.045), (.05, -.04), (.055, -.012), (.06, 0)], (x, y, H), M['white'], 18)
    for x, y in ((1.6, .6), (-1.4, 5.8), (4.0, 4.6)): b.box((x, y, H-.008), (.60, .60, .02), M['white'], bevel=.004); [b.box((x, y, H-.021-.004*k), (.50-.09*k, .50-.09*k, .006), M['shelf'] if k % 2 else M['grey'], bevel=.002) for k in range(5)]
    b.obj('leuchten', col)
    # side walls and goods along them
    b = MB(4); fl = Frame(b, (X0, Y0, 0), (0, 1, 0), (1, 0, 0)); wall_sheet(b, fl.o, (0, 1, 0), D, H, [], M['wall'], nrm=(1, 0, 0)); fl.box(0, D, 2.32, 2.62, 0, .03, M['green'], .003); fl.pic(6.15, 2.355, .85, .24, .034, M['s_brot']); u0, u1 = 5.2, 8.4                 # bread wall
    fl.box(u0, u1, 0, 2.2, .0, .03, M['oak'], .004); fl.box(u0, u1, 2.10, 2.2, 0, .56, M['oak'], .006); [fl.box(u, u+.03, 0, 2.2, 0, .54, M['oak'], .005) for u in (u0, u0+1.06, u0+2.12, u1-.03)]; fl.box(u0+.05, u1-.05, 2.085, 2.10, .30, .34, M['warm'], .002); fl.box(u0, u1, 0, .30, 0, .50, M['oak'], .005)
    for k in range(3):
        for v, dd in ((.62, .52), (1.05, .46), (1.45, .40), (1.80, .34)):
            a, c = u0+.03+k*1.06, u0+1.06+k*1.06; fl.box(a, c, v-.022, v, .03, dd, M['oak'], .003); fl.box(a, c, v-.03, v+.05, dd, dd+.012, M['oak'], .003); kind = int(rng.integers(4)); u = a+.08; wd = (.30, .13, .10, .085)[kind]
            for q in range(4): p0 = fl.at(a+.1+q*.25, v+.012, dd+.0125); b.quad([p0+[0, -.045, -.03], p0+[0, .045, -.03], p0+[0, .045, .03], p0+[0, -.045, .03]], M['preise'], [(q*.066+.005, 0), (q*.066+.057, 0), (q*.066+.057, 1), (q*.066+.005, 1)])
            while u < c-.06:
                g_ = np.array(srgb(rng.choice(['#a8662c', '#8a4c1e', '#c08040', '#6e3c1c']))[:3])*rng.uniform(.8, 1.15)
                for r_ in range(1 if kind == 0 else 2):
                    pt = fl.at(u+rng.normal()*.006, v, .10+(dd-.17)*(r_ if kind else .55)+rng.normal()*.008)
                    if kind == 0: t = np.linspace(-1, 1, 15); b.tube(np.stack([0*t+pt[0]+t*.12, 0*t+pt[1]+t*.02, 0*t+pt[2]+.055], 1), .062*(1-np.abs(t)**3)**.5+.004, M['bread'], 12, glow=g_)
                    elif kind == 1: b.lathe([(.001, 0), (.045, .002), (.056, .022), (.045, .048), (.02, .060), (.001, .062)], pt, M['bread'], 14, glow=g_)
                    elif kind == 2: croissant(b, M['bread'], pt, math.pi/2+rng.normal()*.3, .85, rng)
                    else: t = np.linspace(-1, 1, 21); b.tube(np.stack([0*t+pt[0]+t*.15, 0*t+pt[1], 0*t+pt[2]+.032], 1), .030*(1-np.abs(t)**4)**.5*(1+.08*np.sign(np.sin(t*18)))+.003, M['bread'], 10, glow=g_)
                    if kind == 3: break
                u += (wd*.82 if kind else wd*.55)+rng.uniform(0, .02)
    b.obj('wand_links', col); L['brot'] = area(col, (X0+.62, Y0+(u0+u1)/2, 2.06), (X0+.2, Y0+(u0+u1)/2, .9), 3.0, .10, 42, wb(3000, ref), 'brot', False)
    b = MB(5); fl = Frame(b, (X0, Y0, 0), (0, 1, 0), (1, 0, 0)); shelving(fl, G, M, 8.6, 15.0, ['getr', 'getr', 'getr', 'haush', 'haush']); shelving(fl, G, M, 2.4, 4.9, ['haush', 'suess']); fr_ = Frame(b, (X1, Y0, 0), (0, 1, 0), (-1, 0, 0)); shelving(fr_, G, M, 9.6, 15.2, ['warm', 'dosen', 'sauce', 'trocken']); fr_.box(4.4, 5.6, 0, 2.3, 0, .55, M['green'], .01); fr_.box(4.46, 5.54, .55, 2.2, .52, .56, M['black'], .004)
    b.obj('wandregale', col)
    b = MB(6); fr_ = Frame(b, (X1, Y0, 0), (0, 1, 0), (-1, 0, 0)); wall_sheet(b, fr_.o, (0, 1, 0), D, H, [], M['wall'], nrm=(-1, 0, 0)); fr_.box(0, D, 2.32, 2.62, 0, .03, M['green'], .003); fr_.pic(7.2, 2.355, .85, .24, .034, M['s_obst']); fr_.pic(6.0, 1.35, .60, .80, .03, M['plakat3']); fr_.pic(3.0, 1.2, .72, .96, .03, M['plakat0']); b.obj('wand_rechts', col)
    # fruit and vegetables: stepped crates on the right
    oc = fruit(M, col); op, orr, os_, oi = [], [], [], []; b = MB(7); fr_ = Frame(b, (X1, Y0, 0), (0, 1, 0), (-1, 0, 0)); crates = [(0, .038, 60), (2, .037, 60), (3, .032, 80), (1, .037, 60), (6, .05, 36), (7, .05, 22), (8, .10, 9), (9, .042, 44), (4, .037, 54), (5, .043, 46), (10, .04, 46), (0, .038, 60)]
    fr_.box(5.75, 9.45, 0, .45, 0, 1.30, M['green'], .01); fr_.box(5.75, 9.45, .45, .85, 0, .70, M['green'], .01)
    for tier, (v, w0, sl) in enumerate(((.50, .72, .24), (.90, .10, .24))):
        for k in range(6):
            a = 5.78+k*.61; R = fr_.R @ np.array(Matrix.Rotation(sl, 3, 'X')); o = fr_.at(a+.30, v, w0+.29); kind, r, n = crates[(k+tier*6) % 12]; 
            for c_, s in (((0, 0, .01), (.57, .56, .015)), ((-.285, 0, .08), (.014, .56, .15)), ((.285, 0, .08), (.014, .56, .15)), ((0, -.28, .08), (.57, .014, .15)), ((0, .28, .08), (.57, .014, .15))): b.box(o+R @ np.array(c_), s, M['oak'] if k % 3 else M['black'], R, .003)
            nx, ny = max(2, int(.52/(2*r))), max(2, int(.52/(2*r) if kind not in (6, 7, 10) else .52/(.05))); nx = {6: 3, 7: 2, 10: 3, 8: 3}.get(kind, nx); ny = {8: 3}.get(kind, ny)
            for lz in range(2):
                for ix in range(nx):
                    for iy in range(ny):
                        if lz and rng.random() < .22: continue
                        q = np.array([-.26+.52*(ix+.5+.25*lz)/nx, -.26+.52*(iy+.5+.25*lz)/ny, .075+lz*r*1.25])+rng.normal(size=3)*[.005, .005, .003]; q[:2] = np.clip(q[:2], -.25, .25); op.append(o+R @ q); orr.append((rng.normal()*.35+sl*0, rng.normal()*.35, rng.random()*6.28 if kind not in (6, 7, 10) else math.pi/2+rng.normal()*.12)); s = rng.uniform(.9, 1.1); os_.append((s, s, s)); oi.append(kind)
            p0 = o+R @ np.array([0, .295, .10]); e1 = R @ np.array([1, 0, 0]); e2 = R @ np.array([0, 0, 1.0]); cn = [p0-e1*.10-e2*.06, p0+e1*.10-e2*.06, p0+e1*.10+e2*.07, p0-e1*.10+e2*.07]; s0 = np.cross(cn[1]-cn[0], cn[3]-cn[0]) @ fr_.n; cn = cn if s0 > 0 else [cn[1], cn[0], cn[3], cn[2]]; j = (k*5+tier*3) % 14; b.quad(cn, M['preise'], [(j/14.4+.005, 0), (j/14.4+.058, 0), (j/14.4+.058, 1), (j/14.4+.005, 1)])
    n_ = int(3.7/.12)                                                                                                         # slatted wood wall with price boards and spots
    for i in range(n_): fr_.box(5.75+i*.12, 5.75+i*.12+.108, .86, 2.26, .0, .022, M['oak'], .003, glow=np.array([1, .97, .92])*rng.uniform(.75, 1.1))
    for i, k in enumerate(('plakat0', 'plakat3', 'plakat1')): u = 6.15+i*1.12; fr_.box(u-.02, u+.52, 1.42, 2.10, .022, .040, M['black'], .004); fr_.pic(u, 1.44, .50, .64, .0415, M[k])
    for i in range(4): p_ = fr_.at(6.2+i*.95, 2.95, 1.35); b.lathe([(.001, .10), (.045, .10), (.055, .0), (.050, .0), (.042, .08)], p_, M['black'], 18); b.lathe([(.001, .012), (.040, .012)], p_, M['warm'], 16); b.tube([p_+[0, 0, .1], p_+[0, 0, .24]], .008, M['black'], 7)
    L['obst'] = area(col, fr_.at(7.6, 2.93, 1.35), fr_.at(7.6, .8, .5), 3.0, .10, 70, wb(3300, ref), 'obst', False)
    b.obj('obststand', col); world.scatter('obst', col, op, orr, os_, oi, oc)
    # gondolas, end caps
    cats = {-1.32: (['suess', 'suess', 'warm', 'warm', 'trocken'], ['trocken', 'trocken', 'dosen', 'sauce']), 1.32: (['dosen', 'dosen', 'sauce', 'trocken'], ['haush', 'haush', 'suess', 'getr']), 3.96: (['getr', 'getr', 'haush', 'warm'], ['suess', 'trocken', 'dosen', 'warm']), -3.92: (['getr', 'suess', 'haush', 'sauce'], ['warm', 'trocken', 'sauce', 'dosen'])}
    b = MB(8); g0, g1 = 3.95, 9.55
    for x, (cl, cr) in cats.items():
        for s, ct in ((-1, cl), (1, cr)): F = Frame(b, (x, g0, 0), (0, 1, 0), (s, 0, 0)); shelving(F, G, M, 0, g1-g0, ct)
        F = Frame(b, (x-.46, g0-.01, 0), (1, 0, 0), (0, -1, 0)); shelving(F, G, M, 0, .92, [{-1.32: 'suess', 1.32: 'getr', 3.96: 'warm', -3.92: 'trocken'}[x]], levels=(.17, .60, 1.02, 1.42), top=1.80, d=.40, bay=.92); F.box(0, .92, 1.80, 2.12, .0, .04, M['green'], .006); F.pic(.16, 1.815, .60, .29, .043, M['s_angebot'])
        for u in (rng.uniform(.4, 1.4), rng.uniform(2.2, 3.2), rng.uniform(4, 5)): c = rng.choice(['trocken', 'haush']); q = G.t[c][int(rng.integers(4)) if c == 'trocken' else 0]; [G.put(q[0], (x+rng.normal()*.03, g0+u+k*(q[1]+.01), 2.0+.02+j*q[3]), math.pi/2*(1 if rng.random() < .5 else -1)) for k in range(3) for j in range(2)]
    b.obj('gondeln', col)
    for x, k in ((-2.62, 's_nudeln'), (0, 's_suess'), (2.62, 's_haush')):
        q = MB(9); q.box((x, 5.0, 2.62), (1.0, .02, .30), M['green'], bevel=.004); [q.tube([(x+s*.42, 5.0, 2.77), (x+s*.42, 5.0, H)], .002, M['steel'], 5) for s in (-1, 1)]; img_quad(q, (x-.48, 4.988, 2.485), (1, 0, 0), (0, 0, 1), .96, .27, M[k]); q.obj('haengeschild', col)
    # cold wall
    b = MB(10); F = Frame(b, (X0, Y1, 0), (1, 0, 0), (0, -1, 0)); wall_sheet(b, F.o, (1, 0, 0), W, H, [], M['wall'], nrm=(0, -1, 0)); F.box(.5, W-.5, 0, .22, 0, .85, M['shelf_d'], .008); F.box(.5, W-.5, 2.06, 2.34, 0, .88, M['white'], .012); F.box(.5, W-.5, .2, 2.1, .0, .06, M['white'], .004); F.pic(W/2-.55, 2.40, 1.1, .32, .05, M['s_kuehl']); nb = 13; w = (W-1.0)/nb
    for i in range(nb):
        a = .5+i*w; F.box(a-.02, a+.02, .22, 2.06, .06, .80, M['white'], .004); F.box(a+.03, a+.045, .30, 2.0, .74, .76, M['cold'], .002)
        for v, d_ in ((.30, .70), (.66, .62), (1.00, .58), (1.32, .54), (1.64, .50)): shelf_board(F, a+.02, a+w-.02, v, d_, M, rng); G.fill(F, a+.02, a+w-.02, v, d_, d_-.1, .31, 'kuehl', .93, (3, 8))
        for u, c in ((a+.02, a+.055), (a+w-.055, a+w-.02)): F.box(u, c, .26, 2.04, .815, .845, M['black'], .004)
        F.box(a+.02, a+w-.02, .24, .29, .815, .845, M['black'], .004); F.box(a+.02, a+w-.02, 2.0, 2.05, .815, .845, M['black'], .004); b.quad([F.at(a+.05, .28, .83), F.at(a+w-.05, .28, .83), F.at(a+w-.05, 2.02, .83), F.at(a+.05, 2.02, .83)], M['pane']); F.tube([(a+.075, .95, .85), (a+.075, .96, .885), (a+.075, 1.34, .885), (a+.075, 1.35, .85)], .009, M['chrome'], 8)
    b.obj('kuehlwand', col); L['kuehl'] = area(col, (X0+W/2, Y1-.80, 2.0), (X0+W/2, Y1-.35, .9), W-1.4, .10, 260, wb(5600, ref), 'kuehl', False)
    # ---- tills
    desk, equip, sg = checkout(M); [bpy.context.scene.collection.objects.unlink(o) or col.objects.link(o) for o in (desk, equip)]; flag([desk, equip], near=True); img_quad(sg, (.125, 2.3085, 2.17), (1, 0, 0), (0, 0, 1), .26, .26, M['s_k2']); sg.obj('kassennummer', col)
    for dx, k in ((2.75, 3), (-2.95, 1)):
        inst(desk, col, T(dx, 0)); inst(equip, col, T(dx, 0)); q = MB(53); q.tube([(.255, 2.40, .86), (.255, 2.40, 2.42)], .016, M['grey'], 10); q.box((.255, 2.36, 2.30), (.30, .10, .30), M['white'], bevel=.012); img_quad(q, (.125, 2.3085, 2.17), (1, 0, 0), (0, 0, 1), .26, .26, M[f's_k{k}']); q.box((-.03, 2.30, 1.0), (.42, .02, .20), M['white'], bevel=.003); img_quad(q, (-.23, 2.289, .905), (1, 0, 0), (0, 0, 1), .40, .19, M['s_geschl']); [q.tube([(-.03+s*.15, 2.31, .885), (-.03+s*.15, 2.31, .92)], .008, M['grey'], 7) for s in (-1, 1)]; q.obj('kasse_zu', col, T(dx, 0))
    b = MB(54); chair_till(b, M); ch = flag(b.obj('kassenstuhl', col, T(.80, .05, .10, -math.pi/2)), near=True); [inst(ch, col, T(.92+dx, .15, .10, r)) for dx, r in ((2.75, -1.0), (-2.95, -2.2))]; b = MB(55); [b.box((.86+dx, .10, .05), (.96, 1.35, .10), M['bumper'], bevel=.006) for dx in (0, 2.75, -2.95)]; b.obj('podest', col)
    # what lies on the belt
    G2 = Goods.__new__(Goods); G2.c, G2.t, G2.p, G2.r, G2.s, G2.i, G2.rng = G.c, G.t, [], [], [], [], np.random.default_rng(9); z = .8655; I = lambda c, k: G.t[c][k][0]; op, orr, oi = [], [], []
    for c, k, x, y, r in (('kuehl', 0, .12, .52, .3), ('trocken', 0, -.02, .50, -.2), ('kuehl', 2, -.16, .47, .5), ('dosen', 9, .15, .70, 0), ('trocken', 3, -.05, .74, .15), ('suess', 0, -.17, .62, 1.2), ('getr', 2, .08, 1.40, -.1), ('getr', 2, -.02, 1.43, .1), ('suess', 8, -.14, 1.50, -.5), ('warm', 0, .13, 1.58, .2), ('dosen', 0, .02, 1.60, 0), ('dosen', 1, -.06, 1.66, 0), ('haush', 1, .14, 1.78, .3), ('kuehl', 3, -.14, 1.78, 0), ('kuehl', 3, -.05, 1.81, 0), ('sauce', 0, .06, 1.92, -.4), ('trocken', 1, -.12, 1.98, .3)): G2.put(I(c, k), (x, y, z), r)
    for i in range(6): op.append((-.10+(i % 3)*.066+rng.normal()*.004, .955+(i//3)*.066, z)); orr.append((rng.normal()*.2, rng.normal()*.2, rng.random()*6)); oi.append(0)
    for i in range(4): op.append((.10, .92+i*.036, z+.004*(i % 2))); orr.append((0, 0, rng.normal()*.08)); oi.append(6)
    op.append((-.08, 2.14, z)); orr.append((0, 0, 1.)); oi.append(8); op += [(.12, 2.10, z), (.10, 2.16, z)]; orr += [(0, 0, .1), (0, 0, .2)]; oi += [7, 7]
    flag(G2.obj(col), near=True).name = 'band_ware'; flag(world.scatter('band_obst', col, op, orr, [(1, 1, 1)]*len(op), oi, oc), near=True)
    b = MB(56); 
    for y in (1.18, 2.32): b.box((-.03, y, z+.024), (.48, .040, .046), M['green'], bevel=.006); img_quad(b, (-.25, y-.0204, z+.008), (1, 0, 0), (0, 0, 1), .44, .034, M['s_trenner'])
    b.box((-.075, -.85, .715), (.30, .22, .03), M['bread'], Rz(.2), .008, np.array(srgb('#b98a55')[:3])) if False else None
    t = np.linspace(-1, 1, 15); b.tube(np.stack([-.03+t*.13, .34+.0*t+.80*0+.62*0+.49+t*.02, 0*t+z+.05], 1), .055*(1-np.abs(t)**3)**.5+.004, M['bread'], 12, glow=np.array(srgb('#9a5a26')[:3])); flag(b.obj('band_dinge', col), near=True)
    # queue side: impulse rack, magazines, basket, trolleys
    b = MB(57); F = Frame(b, (-1.86, .95, 0), (0, 1, 0), (1, 0, 0)); shelving(F, G, M, 0, 1.75, ['impuls', 'impuls'], levels=(.18, .42, .64, .86, 1.06), top=1.22, d=.30, bay=.88); F = Frame(b, (-1.86, .95, 0), (0, 1, 0), (-1, 0, 0)); shelving(F, G, M, 0, 1.75, ['impuls', 'suess'], levels=(.18, .50, .80, 1.06), top=1.22, d=.28, bay=.88); b.box((-1.86, .935, .64), (.60, .02, 1.26), M['green'], bevel=.006)
    F = Frame(b, (-2.14, .925, 0), (1, 0, 0), (0, -1, 0))
    for r_ in range(3):
        for k in range(2): a = .05+k*.24; v = .25+r_*.33; F.box(a, a+.22, v-.01, v+.04, .0, .045, M['steel'], .002); j = (r_*2+k) % 4; p0 = F.at(a+.005, v, .036); b.quad([p0, p0+[.21, 0, 0], p0+[.21, .025, .285], p0+[0, .025, .285]], M['hefte'], [((j % 2)*.5, .5-(j//2)*.5), ((j % 2)*.5+.5, .5-(j//2)*.5), ((j % 2)*.5+.5, 1-(j//2)*.5), ((j % 2)*.5, 1-(j//2)*.5)])
    b.obj('quengelregal', col); b = MB(58); cart(b, M); ct = b.obj('wagen', col, T(-3.95, 2.75, 0, .5)); [inst(ct, col, T(4.9, -2.9+.26*k, 0, math.pi)) for k in range(6)]; inst(ct, col, T(.35, 8.6, 0, 2.7))
    b = MB(59)                                                                                                                # red shopping basket behind the second customer and a promo stack
    def basket(o):
        for zz, k in ((.004, .86), (.07, .9), (.14, .95), (.21, 1.0)): p = [(s*.22*k, q*.15*k, zz) for s, q in ((-1, -1), (1, -1), (1, 1), (-1, 1), (-1, -1))]; b.tube(np.array(p)+o, .006 if zz < .2 else .010, M['red_e'], 6)
        for a in np.linspace(-1, 1, 11): [b.box(np.array([a*.20, s*.139, .105])+o, (.012, .004, .21), M['red_e'], Rx(-s*.09), .001) for s in (-1, 1)]
        for a in np.linspace(-1, 1, 7): [b.box(np.array([s*.205, a*.13, .105])+o, (.004, .012, .21), M['red_e'], Ry(s*.14), .001) for s in (-1, 1)]
        b.box(np.array([0, 0, .006])+o, (.38, .26, .008), M['red_e'], bevel=.002)
    for k in range(5): basket(np.array([-1.80, .55, k*.055])); 
    basket(np.array([-1.18, 1.95, 0])); b.obj('koerbe', col); [G.put(I(c, k), (-1.18+x, 1.95+y, .012), r) for c, k, x, y, r in (('suess', 1, -.1, 0, .3), ('dosen', 0, .05, .05, 0), ('dosen', 3, .1, -.05, 0), ('kuehl', 0, 0, -.04, .7))]
    b = MB(60); b.box((2.25, 3.05, .07), (.82, .62, .14), M['oak'], bevel=.004); q = G.t['getr'][2]; [G.put(q[0], (1.90+i*.094, 2.79+j*.068, .14+k*.236), rng.normal()*.03) for k in range(4) for i in range(8) for j in range(8 if k < 3 else 5) if (j < 1 or k == 3 or i in (0, 7) or (k == 2 and j > 4)) and rng.random() > .04]
    b.tube([(2.25, 3.34, .1), (2.25, 3.34, 1.62)], .010, M['steel'], 8); b.box((2.25, 3.335, 1.72), (.42, .012, .56), M['white'], bevel=.003); img_quad(b, (2.05, 3.328, 1.45), (1, 0, 0), (0, 0, 1), .40, .54, M['plakat2']); b.obj('aktion', col)
    # glass front (wild): sliding doors, posters
    b = MB(61); F = Frame(b, (X0, Y0, 0), (1, 0, 0), (0, 1, 0)); ops = [(.6, 4.4, .45, 2.6), (4.9, 7.1, 0, 2.6), (7.6, 11.8, .45, 2.6)]; wall_sheet(b, F.o, (1, 0, 0), W, H, ops, M['wall'], nrm=(0, 1, 0), depth=.2, reveal=M['shelf_d']); [window(b, F, *o, M['shelf_d'], M['pane'], (n_, 0), .2, t=.045) for o, n_ in zip(ops, (2, 1, 2))]; F.pic(1.0, .9, .9, 1.2, -.10, M['plakat1']); F.pic(9.6, .9, .9, 1.2, -.10, M['plakat0']); F.box(0, W, 2.62, 2.92, 0, .03, M['green'], .003); b.box((0, Y0+.75, .008), (2.2, 1.2, .016), M['rubber'], bevel=.003); b.obj('front', col)['wild'] = 1
    G.obj(col)
    # outside + window light
    pano = bpy.data.images.load(os.path.join(ASSETS, 'cafe', 'strasse_%s.exr' % ('day' if day else 'dusk')), check_existing=True); w = bpy.data.worlds.new('k_street'); sc.world = w; w.use_nodes = True; w.node_tree.nodes.clear(); n = NT(w.node_tree); mp = n('ShaderNodeMapping'); n.set(mp, 'Vector', n('ShaderNodeTexCoord').outputs['Generated']); mp.inputs['Rotation'].default_value[2] = math.radians(62); e = n('ShaderNodeTexEnvironment', dict(image=pano)); n.set(e, 'Vector', mp.outputs[0]); bg = n('ShaderNodeBackground', None, _0=e.outputs[0], _1=13 if day else 1.6); n.t.links.new(bg.outputs[0], n('ShaderNodeOutputWorld').inputs[0]); visible_only_camera(w)
    if day: L['front'] = area(col, (.2, Y0-.5, 1.7), (.2, Y0+2, 1.2), W-1.5, 2.1, 210, wb(6200, ref), 'front', False)
    for o in col.objects:
        if o.name.startswith(('wand_links', 'wand_rechts', 'wandregale', 'quengelregal', 'koerbe')): o['wild'] = 1
    cy_ = sc.cycles; cy_.max_bounces = 6; cy_.diffuse_bounces = 3; cy_.glossy_bounces = 4; cy_.transmission_bounces = 4; cy_.transparent_max_bounces = 20; cy_.caustics_reflective = False; cy_.caustics_refractive = False; cy_.sample_clamp_indirect = 3; cy_.blur_glossy = .5; cy_.use_light_tree = True
    print(f'supermarkt: built in {time.time()-t0:.1f}s, {len(col.objects)} objects, {len(G.p)} goods', flush=True); return dict(col=col, marks=dict(MARKS), cams=dict(CAMS), exposure=.1 if day else .15, lights=L, materials=M, variant=variant)

def light_actor(target, heading_deg, cam, variant='tag'):
    """soft ceiling light brought down to a flattering angle; day: cooler help from the glass front, evening: a little warmer and more contrast"""
    T_ = Vector(target); day = variant != 'abend'; front = Vector((T_.x-1.5, Y0, 1.6)); return rig(T_, cam, front if day else Vector((T_.x-2, T_.y-1, 3)), 1.0, (60, 4900) if day else (50, 4000), (9, 4300) if day else (5, 4300), (34, 5200) if day else (40, 5400), 4300, (1.3, 1.3), 1.9, up=.80)
