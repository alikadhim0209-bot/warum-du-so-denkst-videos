"""set_wohnung.py - lived-in German flat: living room (sofa) + dining table + open kitchen.  variants: tag, abend, nacht

    S = set_wohnung.build('tag')      # -> dict(col, marks, cams, exposure)
    set_wohnung.light_actor(eye_vector, heading, cam_vector, 'tag')
Room: x -3.5..3.5, y -3.5..3.9, h 2.72.  Windows in the left wall (-X) and over the kitchen worktop, hall door in the right wall."""
import innen; from innen import *
H = 2.72; X0, X1, Y0, Y1 = -3.5, 3.5, -3.5, 3.9
BACK, LEFT, RIGHT, FRONT = F(X0, Y1, 0, 0), F(X0, Y0, 0, 90), F(X1, Y1, 0, -90), F(X1, Y0, 0, 180)
SOFA = (-1.55, -.2); TAB = (1.75, -.35); WIN = [(1.2, 2.35), (2.85, 4.0), (5.45, 6.5)]; KW = (5.35, 6.3); DOOR = (4.05, 4.95)
MARKS = dict(sofa_l=(-2.02, -.2, .44, 0, 'sit'), sofa_r=(-1.08, -.2, .44, 0, 'sit'), tisch_a=(1.12, -.35, .45, 90, 'sit'), tisch_b=(2.38, -.35, .45, -90, 'sit'), kueche=(1.8, 2.66, 0, 0, 'stand'), wand=(3.06, -2.05, 0, -90, 'stand'), raum=(.2, -.9, 0, 0, 'stand'))
CAMS = dict(totale=((-.55, -4.5, 1.52), (1.02, .1, .84), 27, 5.6), totale_sofa=((.2, -4.5, 1.5), (-1.0, .1, .92), 27, 5.6), sofa=((-1.5, -3.4, 1.2), (-1.55, -.1, .92), 38, 3.2), sofa_l=((-1.62, -1.95, 1.16), (-2.02, -.2, 1.1), 50, 2.4), sofa_r=((-1.5, -1.95, 1.16), (-1.08, -.2, 1.1), 50, 2.4),
    tisch=((1.75, -3.7, 1.35), (1.75, -.2, .98), 38, 3.2), tisch_a=((2.75, -.95, 1.24), (1.12, -.35, 1.14), 50, 2.4), tisch_b=((.6, -.95, 1.24), (2.38, -.35, 1.14), 50, 2.4), kueche=((1.35, .25, 1.5), (1.8, 2.7, 1.28), 42, 2.8), wand=((.55, -2.35, 1.5), (3.06, -2.05, 1.42), 50, 2.8), raum=((-.1, -3.9, 1.5), (.2, -.9, 1.3), 50, 2.8))
SRC = dict(tag=[((-3.5, -1.7, 1.6), 4900, 1.), ((-3.5, -.1, 1.6), 4900, 1.), ((2.3, 3.9, 1.7), 5000, .35)], abend=[((-1.35, .56, 1.1), 3250, .5), ((-3.1, 1.1, 1.45), 3250, .8), ((1.75, -.35, 1.75), 3250, .8), ((3.9, -.6, 1.9), 3250, .35)], nacht=[((-1.35, .56, 1.1), 2700, .8), ((-3.5, -.6, 1.7), 8500, .8)])
EXP = dict(tag=.12, abend=.45, nacht=1.2)

def kitchen_front(b, M, x0, x1, z0, z1, y, knob='griff', mat='kfront', drawers=1):
    zs = np.linspace(z0, z1, drawers+1)
    for a, c in zip(zs, zs[1:]):
        a += .002; c -= .002; u, v = x0+.002, x1-.002; b.box(((u+v)/2, y+.009, (a+c)/2), (v-u, .018, c-a), M[mat], bevel=.002)
        if c-a > .16:
            for s in ((u, u+.055, a, c), (v-.055, v, a, c), (u+.055, v-.055, a, a+.055), (u+.055, v-.055, c-.055, c)): b.box(((s[0]+s[1])/2, y-.003, (s[2]+s[3])/2), (s[1]-s[0], .008, s[3]-s[2]), M[mat], bevel=.0025)
        if knob == 'griff': w = min(.16, (v-u)*.5); xm, zm = (u+v)/2, (c-.030 if drawers > 1 or c-a < .3 else c-.03); b.tube([(xm-w/2, y-.005, zm), (xm-w/2, y-.030, zm), (xm+w/2, y-.030, zm), (xm+w/2, y-.005, zm)], .0045, M['messing'], 8)

def brot():
    m, n = new_mat('i_brot'); ps = posn(n); s = n('ShaderNodeSeparateXYZ', None, _0=ps); g = n.noise(ps, 26, 6, .7); fl = n.m('MULTIPLY', n.ramp(n.noise(ps, 60, 5, .7), .42, .62), n.ramp(s.outputs[2], .96, 1.03)); cut = n.ramp(n.m('ABSOLUTE', n.m('SUBTRACT', n.m('FRACT', n.m('ADD', n.m('MULTIPLY', s.outputs[0], 17), n.m('MULTIPLY', s.outputs[1], 9))), .5)), .02, .10)
    c = n.mix(g, (.13, .045, .014), (.42, .19, .06)); c = n.mix(cut, (.62, .42, .22), c); c = n.mix(n.m('MULTIPLY', fl, .6), c, (.75, .66, .54)); finish(n, P(n, Base_Color=c, Roughness=.75, Normal=n.bump(n.m('ADD', g, n.m('MULTIPLY', cut, .6)), .006, .8))); return m
def uhr(b, M, x, z, r=.15):
    t = lambda a, q, y: (x+q*math.sin(a), y, z+q*math.cos(a)); k = np.linspace(0, 2*np.pi, 49); b.grid(np.array([[t(a, q, y) for q, y in ((0, -.022), (r*.93, -.022), (r*.94, -.034), (r, -.034), (r, 0))] for a in k]), M['weiss'], np.zeros((49, 5, 2)), False, flip=True)
    for i in range(12): a = i*math.pi/6; b.box(t(a, r*.80, -.0235), (.005, .002, .022), M['schwarz'], ry(a), .0005)
    for a, l, w in ((math.radians(312), r*.5, .007), (math.radians(150), r*.74, .005)): b.box(t(a, l*.42, -.026), (w, .002, l), M['schwarz'], ry(a), .0005)

def build(variant='tag', **kw):
    v = variant; day = v == 'tag'; night = v == 'nacht'; col = new_set(); M = base_materials(); rng = np.random.default_rng(11); on = dict(tag=0., abend=1., nacht=0.)[v]
    M['wand'] = painted('wand', '#e6e0d4'); M['wand_gruen'] = painted('wand_gruen', '#8b9684', dirt=.16); M['decke'] = painted('decke', '#eeebe4', dirt=.06); M['passepartout'] = painted('passepartout', '#f0ece2', dirt=0); M['fensterbank'] = lacquer('fensterbank', '#e4e0d8', .3)
    M['boden'] = planks('boden', (1.12, .98, .82), rot=True); M['sofa'] = fabric('sofa', '#8b8172', 'floor.carpet-wool', 2.6, .9, .9, .3, .35, .8); M['sitz'] = fabric('sitz', '#44505a', 'fabric.linen', 3); M['vorhang'] = fabric('vorhang', '#d8cdb9', 'fabric.linen', 2.4, .9, .5, .1, .1, trans=.45)
    M['kissen1'] = fabric('kissen1', '#b9793a', 'fabric.velvet', 2, .7, .4, .2, .7); M['kissen2'] = fabric('kissen2', '#ddd3c0', 'fabric.linen', 3, pattern=('stripe', '#7d8b83', .09, .30)); M['kissen3'] = fabric('kissen3', '#8a4434', 'fabric.linen', 3); M['decke_wolle'] = fabric('decke_wolle', '#d9cfbd', 'fabric.boucle', 2.2, .95, 1, .2, .5, .35)
    M['teppich'] = fabric('teppich', '#c6b89f', 'fabric.boucle', 1.6, .97, 1.3, .3, .4, .35, pattern=('check', '#a7917a', .34, .5)); M['kfront'] = lacquer('kfront', '#5d6f68', .42, .12); M['arbeitsplatte'] = wood('arbeitsplatte', (1.08, .92, .72), 'floor.oak', (.55, .8), .38, vary=.4); M['tischplatte'] = wood('tischplatte', (1.12, .98, .80), 'floor.oak', (.62, .9), .36, vary=.4)
    M['fliesen'] = tiles('fliesen', '#e2dccd', .13, .065, rough=.10, vary=.22); M['brot'] = brot(); M['kaffee'] = lacquer('kaffee', '#24130a', .08); M['handtuch'] = fabric('handtuch', '#e8e2d5', 'fabric.linen', 4, pattern=('stripe', '#a33a2e', .10, .16)); M['blatt'] = fabric('blatt', '#5c7f3f', 'fabric.velvet', 3, .45, .3, .4, 0, .4, trans=.3)
    lampon = lambda k: k if not day else 0.; M['schirm'] = shade_mat('schirm', '#e6d6b8', lampon(1.6 if on else .55)); M['schirm_aus'] = shade_mat('schirm_aus', '#e6d6b8', lampon(2.2*on)); M['mantel1'] = fabric('mantel1', '#33404f', 'floor.carpet-wool', 3); M['mantel2'] = fabric('mantel2', '#a07a4c', 'floor.carpet-wool', 3); M['schal'] = fabric('schal', '#8f3b34', 'fabric.boucle', 3, contrast=.4)
    O = {}
    def out(b, name, X=None, **fl): o = b.obj(name, col, X); flag(o, **fl); O[name] = o; return o
    # ---- shell
    bk = MB(1); hop = (KW[0], KW[1], 1.12, 2.2); wall(bk, 7., H, [hop], M['wand'], .3, M['weiss']); skirting(bk, 3.8, [], M['weiss']); window(bk, M, *hop, seed=3, sash=1, transom=False); out(bk, 'wand_hinten', BACK, wild=1)
    b = MB(2); ops = [(a, c, .80, 2.38) for a, c in WIN]; wall(b, 7.4, H, ops, M['wand'], .32, M['weiss']); skirting(b, 7.4, [], M['weiss'])
    for i, o in enumerate(ops): window(b, M, *o, seed=i)
    for i, (a, c) in enumerate(WIN): radiator(b, M, ((a+c)/2, -.09, .10), 1.0, .56); b.tube([(a-.32, -.11, 2.52), (c+.32, -.11, 2.52)], .012, M['messing'], 10); [b.lathe([(.001, -.02), (.02, -.012), (.022, 0), (.014, .018), (.001, .02)], (q, -.11, 2.52), M['messing'], 12) for q in (a-.33, c+.33)]; [b.box((q, -.055, 2.52), (.014, .11, .02), M['messing']) for q in (a-.26, c+.26)]
    out(b, 'wand_links', LEFT, wild=1); b = MB(4)
    for i, (a, c) in enumerate(WIN):
        pleats(b, a-.30, a+.06, .015, 2.50, M['vorhang'], -.11, i*7+1, .034, .085); pleats(b, c-.05, c+.30, .015, 2.50, M['vorhang'], -.11, i*7+2, .034, .085)
    out(b, 'vorhaenge', LEFT, wild=1)
    b = MB(5); dop = (DOOR[0], DOOR[1], 0, 2.05); wall(b, 7.4, H, [dop], M['wand'], .16, M['weiss']); framed(b, M, 3.38, 1.60, .42, .56, pil_picture('botanik', 0), 'eiche', .05); uhr(b, M, 2.72, 1.92); skirting(b, 7.4, [(dop[0]-.08, dop[1]+.08, 0, 1)], M['weiss']); switch(b, M, dop[1]+.24, 1.06); switch(b, M, 6.75, .30, socket=True); switch(b, M, 6.84, .30, socket=True); out(b, 'wand_rechts', RIGHT, wild=1)
    b = MB(6); door(b, M, .90, 2.05, 'weiss', ang=96, hinge=1, th=.16); out(b, 'tuer', RIGHT @ F((DOOR[0]+DOOR[1])/2, 0), wild=1)
    b = MB(7); wall(b, 7., H, [], M['wand']); skirting(b, 7., [], M['weiss']); out(b, 'wand_vorn', FRONT, wild=1)
    b = MB(8); b.quad([(X0, Y0, 0), (X1, Y0, 0), (X1, Y1, 0), (X0, Y1, 0)], M['boden']); out(b, 'boden'); b = MB(9); b.quad([(X0, Y1, H), (X1, Y1, H), (X1, Y0, H), (X0, Y0, H)], M['decke']); b.quad([(X0-1, Y1+1, H+.2), (X1+2, Y1+1, H+.2), (X1+2, Y0-1, H+.2), (X0-1, Y0-1, H+.2)], M['decke'])
    for X, L in ((BACK, 7.), (LEFT, 7.4), (RIGHT, 7.4)):                                                                   # small cornice
        t = np.linspace(0, np.pi/2, 7); pr = [(-.075+.075*math.sin(k), H-.075+.075*(1-math.cos(k))) for k in t]; G = np.array([[tuple(X @ Vector((x, -.002+(-.075-y)*1., z))) for y, z in pr] for x in (0, L)]); b.grid(G, M['decke'], np.zeros((2, 7, 2)), True)
    out(b, 'decke', wild=1)
    # ---- hall behind the door (seen through the opening)
    b = MB(10); hx = 1.45; hm = painted('wand_flur', '#cfc3a9'); 
    for q in ([(0, hx, 0), (3.2, hx, 0), (3.2, hx, H), (0, hx, H)], [(0, 0, 0), (0, hx, 0), (0, hx, H), (0, 0, H)], [(3.2, hx, 0), (3.2, 0, 0), (3.2, 0, H), (3.2, hx, H)], [(0, 0, H-.1), (0, hx, H-.1), (3.2, hx, H-.1), (3.2, 0, H-.1)]): b.quad(q, hm)
    b.quad([(0, 0, 0), (3.2, 0, 0), (3.2, hx, 0), (0, hx, 0)], M['boden']); b.quad([(-.5, .161, 0), (1.13, .161, 0), (1.13, .161, H), (-.5, .161, H)], hm); b.box((1.6, hx-.012, 1.68), (1.25, .024, .11), M['eiche'])
    for i in range(6): x = 1.08+i*.21; b.tube([(x, hx-.02, 1.67), (x, hx-.075, 1.665), (x, hx-.09, 1.70)], .006, M['messing'], 7)
    coat(b, M, (1.29, hx-.04, 1.68), .44, 1.0, M['mantel1'], 3); coat(b, M, (1.72, hx-.04, 1.68), .40, .82, M['mantel2'], 5); pleats(b, 2.0, 2.16, .72, 1.68, M['schal'], hx-.09, 6, .02, .05); b.box((1.6, hx-.16, .24), (1.0, .30, .03), M['eiche']); b.box((1.6, hx-.16, .02), (1.0, .30, .03), M['eiche']); [b.box((1.6+s*.49, hx-.16, .24), (.03, .30, .46), M['eiche']) for s in (-1, 1)]; b.box((1.6, hx-.16, .47), (1.04, .32, .03), M['eiche'])
    [shoe(b, M, (1.28+i*.30+k*.05, hx-.18, .255 if i < 2 else 0), .05*k, c, i == 1) for i, c in enumerate(('#20242a', '#7a4a2a', '#d8d4cc')) for k in (-1, 1)]
    b.box((.62, hx-.02, 1.45), (.50, .03, 1.05), M['nuss']); b.quad([(.40, hx-.0365, .955), (.84, hx-.0365, .955), (.84, hx-.0365, 1.945), (.40, hx-.0365, 1.945)], M['spiegel'])
    out(b, 'diele', RIGHT @ F(2.9, .0), wild=1)
    # ---- sofa corner
    b = MB(12); sofa(b, M, seed=4); SX = F(*SOFA); out(b, 'sofa', SX, near=1)
    ku = lambda nm, k, m, p, e: flag(cloth(nm, k, M[m], col, SX @ Matrix.Translation(p) @ Matrix.Rotation(e[2], 4, 'Z') @ Matrix.Rotation(e[0], 4, 'X') @ Matrix.Rotation(e[1], 4, 'Z')), near=1)
    ku('kissen_a', 'cush0', 'kissen1', (-.84, .13, .665), (1.32, .10, .42)); ku('kissen_b', 'cush2', 'kissen2', (.80, .11, .625), (1.30, -.06, -.30)); ku('kissen_c', 'cush1', 'kissen3', (.04, .085, .645), (1.24, .16, .12))
    flag(cloth('wolldecke', 'throw0', M['decke_wolle'], col, SX @ F(1.04, -.06, .015) @ Matrix.Rotation(math.pi, 4, 'Z') @ Matrix.Scale(1.0, 4), .006), near=1)
    b = MB(13); nx, ny = 60, 44; x, y = np.meshgrid(np.linspace(-1.35, 1.35, nx), np.linspace(-.95, .95, ny), indexing='ij'); z = .011+.003*np.sin(x*3+1)*np.sin(y*4)+.010*np.exp(-((x-1.3)**2+(y+.9)**2)/.02); b.grid(np.stack([x+.006*np.sin(y*6), y+.005*np.sin(x*5), z], -1), M['teppich'], np.stack([x, y], -1))
    for s in (-1, 1): [b.tube([(s*1.35, yy, .009), (s*(1.40+rng.normal()*.008), yy+rng.normal()*.012, .004)], .0028, M['decke_wolle'], 5, caps=False) for yy in np.linspace(-.94, .94, 95)]
    out(b, 'teppich', F(-1.45, -1.38, 0, 3)); flag(place('table.coffee-rect', col, F(-1.48, -1.42, 0, 86), (1.0, .98, 1.02)), wild=1); b = MB(14); tz = .392
    zt = book_stack(b, M, (-.22, .10, tz), rng, 3, .20, .27, .3); mug(b, M, (.12, -.10, tz), 'keramik_blau', 2.2); mug(b, M, (-.33, -.14, tz), 'keramik', .4); b.box((.17, .13, tz+.009), (.045, .17, .018), M['schwarz'], rz(.5), .006); b.lathe([(.001, 0), (.036, .001), (.038, .075), (.034, .075), (.033, .055), (.001, .055)], (-.21, .09, zt), M['keramik_ocker'], 24); b.box((.36, .06, tz+.003), (.21, .28, .006), M['vcol'], rz(-.35), .001, glow=(.55, .60, .58)); out(b, 'couchtisch_dinge', F(-1.48, -1.42), wild=1)
    # console with lamp behind the sofa
    b = MB(15); b.box((0, 0, .73), (1.5, .28, .028), M['eiche']); [b.box((s*.70, t*.11, .36), (.035, .035, .715), M['eiche']) for s in (-1, 1) for t in (-1, 1)]; b.box((0, 0, .22), (1.42, .25, .02), M['eiche']); L1 = shade_lamp(b, M, (.20, 0, .744), .46, .09, .155, .20, shade='schirm'); book_stack(b, M, (-.30, 0, .744), rng, 4, .17, .23, 1.4); books(b, M, -.62, .55, -.11, .232, rng, .27, .2)
    bowl(b, M, (.52, 0, .744), .10, .06, 'keramik_ocker'); out(b, 'konsole', F(-1.55, .56)); place('decor.vase-tall', col, F(-2.12, .55, .744, 30), .62)
    b = MB(16); st = np.random.default_rng(4)                                                                             # dried grass in the vase
    for i in range(17): a, r_ = st.random()*6.28, st.uniform(.05, .17); q = np.linspace(0, 1, 7); hh = st.uniform(.32, .50); p = np.stack([r_*math.cos(a)*q**1.6, r_*math.sin(a)*q**1.6, .15+hh*q], -1); b.tube(p, .0011, M['vcol'], 4, glow=(.42, .32, .17)); b.tube(p[-3:]+[0, 0, .01], [.003, .009, .001], M['vcol'], 6, glow=np.array((.55, .42, .26))*st.uniform(.7, 1.1))
    out(b, 'graeser', F(-2.12, .55, .744)); 
    # ---- reading corner and bookshelf on the back wall
    b = MB(17); sw, sh, sd = 2.75, 2.22, .31; cols = np.linspace(0, sw, 5); W = M['eiche_hell']
    for x in cols: b.box((x, sd/2, sh/2), (.024, sd, sh), W)
    zs = [.07, .44, .80, 1.13, 1.45, 1.80, sh-.012]
    for z in zs: b.box((sw/2, sd/2, z-.012), (sw, sd, .024), W)
    b.quad([(0, sd-.004, 0), (sw, sd-.004, 0), (sw, sd-.004, sh), (0, sd-.004, sh)], M['wand_gruen']); r2 = np.random.default_rng(21)
    for i in range(4):
        for j in range(6):
            a, c, z, hh = cols[i]+.016, cols[i+1]-.016, zs[j], zs[j+1]-zs[j]-.03; k = r2.random()
            if j == 0: (b.box(((a+c)/2, .15, z+.13), (c-a-.03, .28, .255), M['korb'] if 'korb' in M else M['eiche'], bevel=.012) if i % 2 else books(b, M, a, c, .03, z, r2, hh-.01, .24)); continue
            if k < .56: e = books(b, M, a, c, .03, z, r2, hh-.01, .21, fill=r2.uniform(.62, 1.02)); e < c-.16 and book_stack(b, M, (min(e+.12, c-.11), .15, z), r2, 2, .15, .2, .1)
            elif k < .72: book_stack(b, M, (a+.14, .15, z), r2, 3, .17, .22, .1); b.lathe([(.001, 0), (.045, .001), (.062, .06), (.03, .13), (.022, .165), (.03, .18), (.027, .18), (.001, .16)], (c-.15, .14, z), M[['keramik', 'keramik_blau', 'keramik_ocker'][j % 3]], 24)
            elif k < .86: e = books(b, M, a, c, .03, z, r2, hh-.01, .21, fill=.5); X = F(c-.14, .13, z); R = rx(-.12); b.box((c-.14, .15, z+.105), (.155, .014, .21), M['nuss'], R, .003); q = lambda u, w_: np.array([c-.14, .15, z+.105])+R @ np.array([u, -.0078, w_]); b.quad([q(-.064, -.09), q(.064, -.09), q(.064, .09), q(-.064, .09)], picmat(pil_picture(['foto_meer', 'foto_stadt', 'foto_abend', 'foto_platz'][(i+j) % 4], j, 420, 600)), [(0, 0), (1, 0), (1, 1), (0, 1)])
            else: bowl(b, M, (a+.17, .15, z), .10, .07, 'terrakotta'); books(b, M, a+.32, c, .03, z, r2, hh-.01, .21)
    out(b, 'regal', F(-3.32, Y1-.325), wild=1); place('plant.table', col, F(-2.35, Y1-.18, 1.45, 0), .85)
    flag(place('chair.lounge-midcentury', col, F(-2.35, 2.05, 0, 28), .86), wild=1); cloth('kissen_d', 'cush3', M['kissen2'], col, F(-2.36, 2.13, .60, 28) @ Matrix.Rotation(1.15, 4, 'X'))
    b = MB(18); L2 = floor_lamp(b, M, (0, 0, 0)); out(b, 'stehlampe', F(-3.08, 1.22)); place('table.side-tall', col, F(-1.62, 2.35, 0, 15), .72); b = MB(19); mug(b, M, (.02, -.03, 0), 'keramik_ocker'); book_stack(b, M, (-.06, .06, 0), rng, 2, .13, .19, .5); out(b, 'beistell_dinge', F(-1.62, 2.35, .548)); place('plant.floor-tall', col, F(-3.02, 3.05, 0, 70), 1.05); place('plant.floor-02', col, F(-3.05, -2.75, 0, 200), .95)
    # wall between shelf and kitchen: small sideboard with plant and pictures
    b = MB(20); framed(b, M, 3.18, 1.62, .50, .66, pil_picture('abstrakt', 0), 'eiche', .055); framed(b, M, 3.60, 1.42, .23, .30, pil_picture('foto_abend', 1, 420, 560), 'schwarz', .03, tilt=.012); out(b, 'bilder_hinten', BACK, wild=1); place('plant.floor-tall', col, F(-.12, 3.42, 0, 10), 1.0)
    # ---- pictures at the right wall (mark wand)
    b = MB(21); PX = [(5.45, 1.66, .52, .70, 'abstrakt', 4, 'schwarz'), (5.97, 1.80, .34, .44, 'foto_meer', 2, 'eiche'), (5.97, 1.33, .34, .40, 'botanik', 1, 'eiche'), (6.40, 1.62, .40, .54, 'abstrakt', 1, 'nuss'), (6.80, 1.80, .26, .34, 'foto_stadt', 3, 'schwarz'), (6.80, 1.42, .26, .26, 'botanik', 2, 'weiss')]
    for i, (x, z, w, h, k, s, f) in enumerate(PX): framed(b, M, x, z, w, h, pil_picture(k, s, 600, int(600*(h-.12)/(w-.12))), f, .045 if w > .3 else .03, tilt=rng.normal()*.006)
    out(b, 'bilder_wand', RIGHT, wild=1); b = MB(21)      # own object: "weg": ["bilder_wand"] leaves the wall over the sideboard empty
    b.box((6.3, -.15, .80), (1.5, .26, .025), M['eiche']); b.box((6.3, -.15, .42), (1.46, .24, .02), M['eiche']); [b.box((6.3+s*.72, -.15, .40), (.03, .25, .80), M['eiche']) for s in (-1, 1)]; books(b, M, 5.62, 6.4, -.27, .43, rng, .30, .22); books(b, M, 6.5, 7.0, -.27, .025, rng, .30, .22); bowl(b, M, (5.78, -.15, .8125), .085, .05, 'keramik_blau'); book_stack(b, M, (6.86, -.15, .8125), rng, 3, .16, .22, .1); out(b, 'bilder_rechts', RIGHT, wild=1); place('decor.vase-brass', col, F(3.35, -2.5, .8125, 0), .55); place('plant.table', col, F(3.35, -3.12, .8125+.10, 0), .9)
    # ---- dining table (near) with chairs
    b = MB(22); tw, tl = .86, 1.36; b.box((0, 0, .735), (tl, tw, .032), M['tischplatte'], bevel=.006); [b.box((s*(tl/2-.07), t*(tw/2-.07), .36), (.055, .055, .72), M['eiche'], bevel=.008) for s in (-1, 1) for t in (-1, 1)]; [b.box((0, t*(tw/2-.07), .68), (tl-.18, .022, .075), M['eiche']) for t in (-1, 1)]; [b.box((s*(tl/2-.07), 0, .68), (.022, tw-.18, .075), M['eiche']) for s in (-1, 1)]
    TX = F(TAB[0], TAB[1], 0, 90); out(b, 'esstisch', TX, near=1); b = MB(23); z = .752; mug(b, M, (-.22, .22, z), 'keramik_ocker', 1.2); mug(b, M, (.10, -.26, z), 'keramik', -2.0); bowl(b, M, (.34, .02, z), .135, .075, 'keramik_blau'); fruit(b, M, (.34, .02, z), rng, 7, .12); b.box((-.42, -.16, z+.002), (.30, .21, .004), M['vcol'], rz(.25), .0006, glow=(.80, .79, .74)); b.box((-.44, -.15, z+.0055), (.21, .15, .002), M['vcol'], rz(-.12), .0005, glow=(.70, .72, .72)); b.tube([(-.36, -.10, z+.010), (-.25, -.17, z+.010)], .0045, M['schwarz'], 8); out(b, 'tisch_dinge', TX, near=1)
    b = MB(24); glass(b, M, (-.02, .30, z)); bottle(b, M, (.50, -.20, z), h=.29); out(b, 'tisch_glas', TX, near=1)      # own object: "weg": ["tisch_glas"] when it stands in front of a person
    for nm, (x, y, h_) in dict(stuhl_a=(1.12, -.35, 90), stuhl_b=(2.38, -.35, -90), stuhl_c=(1.82, .72, 8)).items(): b = MB(24); chair(b, M, None); out(b, nm, F(x, y, 0, h_), near=1 if nm != 'stuhl_c' else 0)
    pl = place('light.pendant-modern', col, F(TAB[0], TAB[1], 1.66, 0), 1.0); flag(pl, wild=1); b = MB(25); b.tube([(TAB[0], TAB[1], 2.55), (TAB[0], TAB[1], H)], .004, M['schwarz'], 6); out(b, 'kabel', wild=1)
    # ---- kitchen
    KX = F(0, Y1); b = MB(30); x0, x1 = .38, 2.86; ka = M['arbeitsplatte']; b.box(((x0+x1)/2, -.29, .43), (x1-x0, .54, .70), M['kfront']); b.box(((x0+x1)/2, -.27, .05), (x1-x0, .50, .10), M['schwarz'])
    kitchen_front(b, M, .98, 1.38, .10, .87, -.60, drawers=4); kitchen_front(b, M, 1.38, 1.98, .10, .87, -.60); kitchen_front(b, M, 1.98, 2.43, .10, .87, -.60); kitchen_front(b, M, 2.43, 2.86, .10, .87, -.60, drawers=3)
    b.box((.68, -.585, .45), (.594, .03, .60), M['schwarz']); b.box((.68, -.602, .42), (.50, .006, .38), M['ofenglas']); b.box((.68, -.598, .815), (.594, .02, .105), M['stahl']); b.tube([(.45, -.60, .70), (.45, -.64, .70), (.91, -.64, .70), (.91, -.60, .70)], .008, M['stahl'], 8); [b.lathe([(.001, .03), (.018, .028), (.02, 0)], (.46+i*.11, -.61, .815), M['schwarz'], 14) if 0 else b.tube([(.46+i*.11, -.607, .815), (.46+i*.11, -.635, .815)], .017, M['schwarz'], 14) for i in range(5)]
    b.box(((x0+x1)/2, -.305, .888), (x1-x0+.01, .62, .036), ka, bevel=.004); b.box((.68, -.32, .908), (.56, .50, .005), M['ofenglas'], bevel=.002); T0 = .906
    b.quad([(x0, -.006, .90), (3.5, -.006, .90), (3.5, -.006, 1.12), (x0, -.006, 1.12)], M['fliesen']); wx0, wx1 = X0+KW[0], X0+KW[1]; [b.quad([(p, -.006, 1.12), (q, -.006, 1.12), (q, -.006, 1.62), (p, -.006, 1.62)], M['fliesen'], [(p, 1.12-.90), (q, 1.12-.90), (q, 1.62-.90), (p, 1.62-.90)]) for p, q in ((x0, wx0-.01), (wx1+.01, 3.5))]
    b.box((2.18, -.31, T0+.001), (.56, .42, .008), M['stahl'], bevel=.003); b.box((2.14, -.31, T0-.03), (.44, .34, .075), M['eisen'], bevel=.01); b.tube([(2.18, -.09, T0), (2.18, -.09, T0+.24), (2.18, -.11, T0+.30), (2.18, -.17, T0+.325), (2.18, -.24, T0+.30), (2.18, -.255, T0+.23)], .012, M['chrom'], 12); b.tube([(2.20, -.09, T0+.05), (2.27, -.10, T0+.09)], .006, M['chrom'], 8)
    b.box((.68, -.16, 1.70), (.60, .30, .05), M['stahl']); b.box((.68, -.13, 2.12), (.26, .24, .82), M['stahl'])                              # hood
    for z in (1.42, 1.76): b.box((1.40, -.12, z), (.72, .22, .028), M['eiche']); [b.box((1.40+s*.28, -.10, z-.045), (.02, .18, .07), M['messing']) for s in (-1, 1)]
    for i in range(5): jar(b, M, (1.11+i*.095, -.12, 1.434), .036, .10+.02*(i % 2), col=[(.75, .62, .40), (.30, .16, .08), (.8, .75, .62), (.55, .2, .08), (.35, .38, .15)][i])
    [mug(b, M, (1.62+.0*i, -.12, 1.434+i*.092), ['keramik', 'keramik_blau'][i], 2.6, None, .95) for i in range(2)]; [b.lathe([(.001, 0), (.05, .001), (.11, .012), (.112, .015), (.001, .008)], (1.20, -.12, 1.774+i*.009), M['keramik'], 28) for i in range(7)]; [bowl(b, M, (1.45, -.12, 1.774+i*.022), .075, .05, ['keramik', 'keramik_ocker'][i % 2]) for i in range(4)]; [glass(b, M, (1.60+i*.078, -.11, 1.774), .03, .13) for i in range(2)]
    b.lathe([(.001, 0), (.075, .001), (.078, .02), (.082, .03), (.072, .15), (.055, .19), (.001, .20)], (1.12, -.24, T0), M['stahl'], 30); b.tube([(1.12-.055, -.24, T0+.18), (1.12-.11, -.24, T0+.19), (1.12-.125, -.24, T0+.13), (1.12-.085, -.24, T0+.05)], .010, M['schwarz'], 10); b.tube([(1.12+.06, -.24, T0+.125), (1.12+.12, -.24, T0+.165)], [.016, .008], M['stahl'], 10); b.lathe([(.001, .02), (.012, .015), (.012, 0)], (1.12, -.24, T0+.20), M['schwarz'], 12)
    soft(b, (1.42, -.24, T0+.095), (.28, .16, .18), M['creme'], .03, n=10); b.box((1.42, -.24, T0+.183), (.20, .028, .006), M['schwarz']); [b.box((1.42+s*.055, -.262+.044*(s > 0), T0+.19), (.10, .013, .05), M['vcol'], None, .004, glow=(.62, .40, .20)) for s in (0,)]; b.box((1.78, -.05, T0+.17), (.24, .018, .34), M['brett'], rx(-.09), .006); b.box((1.73, -.085, T0+.12), (.17, .014, .24), M['nuss'], rx(-.12), .006)
    b.box((1.68, -.33, T0+.075), (.09, .13, .15), M['nuss'], bevel=.006); [b.box((1.655+(i % 2)*.045, -.36+i*.018, T0+.19), (.014, .022, .10), M['schwarz'], rx(.15), .004) for i in range(4)]; bottle(b, M, (2.52, -.14, T0), 'gruen', .27, .033); bottle(b, M, (2.60, -.18, T0), 'gelb', .23, .029); jar(b, M, (2.70, -.14, T0), .05, .17, col=(.85, .78, .6))
    [b.tube([(2.48+i*.035, -.45, T0+.012), (2.48+i*.035, -.45, T0+.09), (2.48+i*.035, -.28, T0+.09), (2.48+i*.035, -.28, T0+.012)], .0025, M['chrom'], 6) for i in range(9)]; b.box((2.62, -.365, T0+.008), (.36, .24, .010), M['stahl']); [b.tube([(2.52+i*.05, -.365-.105, T0+.12), (2.52+i*.05+.012, -.365+.0, T0+.12), (2.52+i*.05, -.365+.105, T0+.12)], .0, M['keramik'], 4) if 0 else None for i in range(3)]
    for i in range(4): th = np.linspace(0, 2*np.pi, 29); rr = np.linspace(0, .105, 5); b.grid(np.array([[(2.515+i*.036+.010*(r/.105)**2, -.365+r*math.cos(a), T0+.125+r*math.sin(a)) for r in rr] for a in th]), M['keramik'], np.zeros((29, 5, 2)))
    pleats(b, .58, .80, .40, .705, M['handtuch'], -.655, 9, .008, .07, 14, .4); out(b, 'kuechenzeile', KX, wild=1)
    b = MB(31); fm = lacquer('kuehl', '#dfe0dc', .28, .06); 
    for z0, z1 in ((.03, .62), (.63, 1.86)): soft(b, (0, -.33, (z0+z1)/2), (.60, .64, z1-z0), fm, .018, n=6)
    b.box((-.27, -.665, .52), (.022, .03, .16), M['stahl']); b.box((-.27, -.665, .82), (.022, .03, .34), M['stahl'])
    for x, z, w, h, k, s in ((.05, 1.38, .19, .26, 'kind', 1), (-.13, 1.52, .11, .11, 'notiz', 0), (.17, 1.62, .10, .13, 'foto_abend', 4), (-.12, 1.30, .11, .14, 'notiz', 1), (.02, 1.66, .10, .10, 'notiz', 2)): t = rng.normal()*.05; R = ry(t); q = lambda u, w_: np.array([x, -.6545, z])+R @ np.array([u, 0, w_]); b.quad([q(-w/2, -h/2), q(w/2, -h/2), q(w/2, h/2), q(-w/2, h/2)], picmat(pil_picture(k, s, 400, int(400*h/w))), [(0, 0), (1, 0), (1, 1), (0, 1)]); b.tube([(x, -.654, z+h/2-.015), (x, -.662, z+h/2-.015)], .011, M[['rot', 'gelb', 'schwarz', 'gruen'][int(rng.integers(4))]], 14)
    b.box((-.05, -.30, 1.99), (.36, .28, .24), M['nuss'], bevel=.01); out(b, 'kuehlschrank', F(3.18, Y1), wild=1)
    b = MB(32); px0, px1 = 1.0, 3.5; b.box(((px0+px1)/2+.02, 0, .44), (px1-px0-.06, .52, .86), M['kfront']); [b.box((px0+.32+i*.62, -.268, .47), (.56, .012, .74), M['kfront'], bevel=.004) for i in range(4)]; b.box(((px0+px1)/2, 0, .05), (px1-px0-.10, .46, .1), M['schwarz']); out(b, 'theke', F(0, 2.05), wild=0); b = MB(33); b.box(((px0+px1)/2-.02, 0, .888), (px1-px0+.04, .66, .036), ka, bevel=.005); out(b, 'theke_platte', F(0, 2.05), near=1); b = MB(34)
    b.box((1.78, .02, T0+.012), (.42, .27, .024), M['brett'], rz(.10), .008); soft(b, (1.70, .05, T0+.07), (.22, .11, .10), M['brot'], .045, (.004, .004, .012), 14, rz(.2), .003, glow=(.33, .15, .055)); [b.box((1.86+i*.018, .02, T0+.063), (.011, .10, .085), M['vcol'], rz(.2) @ ry(.25+i*.1), .004, glow=(.72, .56, .36)) for i in range(2)]; b.box((1.88, -.09, T0+.0255), (.19, .025, .0025), M['stahl'], rz(-.2), .0006); b.box((2.02, -.118, T0+.030), (.11, .024, .018), M['schwarz'], rz(-.2), .006); [b.lathe([(max(.034*math.sin(t), .0006), .030-.030*math.cos(t)) for t in np.linspace(0, np.pi, 11)], p, M['vcol'], 18, glow=(.55, .035, .02)) for p in ((2.16, .06, T0), (2.22, -.01, T0), (2.12, -.02, T0+.0))]
    bowl(b, M, (2.62, .06, T0), .15, .085, 'keramik'); fruit(b, M, (2.62, .06, T0+.008), rng, 8, .13); glass(b, M, (1.36, -.08, T0), .034, .13); mug(b, M, (1.25, .08, T0), 'keramik_blau', 2.4); out(b, 'theke_dinge', F(0, 2.05), near=1); b = MB(35); b.lathe([(.001, 0), (.07, .001), (.085, .13), (.080, .13), (.068, .01), (.001, .01)], (3.05, .02, T0), M['terrakotta'], 28); b.lathe([(.078, .115), (.001, .118)], (3.05, .02, T0), M['schwarz'], 20); leaf_plant(b, (3.05, .02, T0+.11), M['blatt'], np.random.default_rng(3), 26, .30, .009, 1.15); out(b, 'kraeuter', F(0, 2.05))
    # colour for the bread: vcol needs a glow colour, soft() has none
    # ---- TV side (behind the usual camera)
    lb = place('cabinet.wood-modern', col, F(-1.5, Y0+.28, 0, 180), .82); b = MB(40); b.box((0, -.04, 1.02), (1.24, .035, .71), M['schwarz'], bevel=.006); b.quad([(-.61, -.0585, .675), (.61, -.0585, .675), (.61, -.0585, 1.365), (-.61, -.0585, 1.365)], M['ofenglas']); framed(b, M, 1.4, 1.62, .5, .7, pil_picture('botanik', 3), 'eiche'); framed(b, M, -1.35, 1.6, .42, .54, pil_picture('foto_platz', 5), 'schwarz'); tv = out(b, 'fernseher', FRONT @ F(5.0, 0), wild=1); join([O['wand_vorn'], tv, *lb], 'wand_vorn'); O.pop('fernseher')
    # window sills
    b = MB(41); [bottle(b, M, (1.55, .02, .803), 'trinkglas', .2, .04) for _ in range(1)]; b.lathe([(.001, 0), (.055, .001), (.07, .11), (.066, .11), (.055, .01), (.001, .01)], (3.15, .03, .803), M['keramik'], 26); leaf_plant(b, (3.15, .03, .90), M['blatt'], np.random.default_rng(6), 20, .34, .011, 1.0); b.lathe([(.001, 0), (.06, .001), (.075, .12), (.071, .12), (.06, .01), (.001, .01)], (5.75, .03, .803), M['terrakotta'], 26); leaf_plant(b, (5.75, .03, .91), M['blatt'], np.random.default_rng(8), 16, .36, .022, 1.35, .5); out(b, 'fensterbank_dinge', LEFT, wild=1); b = MB(42); b.lathe([(.001, 0), (.05, .001), (.062, .10), (.058, .10), (.05, .01), (.001, .01)], (5.55, .03, 1.122), M['keramik_ocker'], 24); leaf_plant(b, (5.55, .03, 1.21), M['blatt'], np.random.default_rng(9), 18, .24, .010, 1.2); bottle(b, M, (6.12, .04, 1.122), 'gruen', .24, .035); out(b, 'kuechenfenster_dinge', BACK, wild=1)
    # ---- outside and light
    img = ti('aussen_tag.jpg' if day else 'aussen_abend.jpg'); kb = dict(tag=5., abend=.75, nacht=.10)[v]; tn = dict(tag=(1, 1, 1.02), abend=(.75, .9, 1.25), nacht=(.45, .65, 1.2))[v]
    backdrop(col, LEFT @ F(3.0, 0), img, kb, tint=tn, haze=.3*day); [backdrop(col, LEFT @ F(3.0+q, 0), img, kb, -11, tint=tn, haze=.3*day) for q in (-11, 11)];      # mirrored neighbours for oblique views
    backdrop(col, BACK @ F(7.6, 0), img, kb, 15, 11.25, 10., 2.2, tint=tn, haze=.3*day)
    def pane(X, x0, x1, z0, z1, e, k, nm): q = lambda y: X @ Vector(((x0+x1)/2, y, (z0+z1)/2)); o = world.area(col, q(.03), q(-1.), (x1-x0)*.9, (z1-z0)*.9, e, k, nm); o.visible_glossy = False; return o
    E, K = dict(tag=(75, 4950), abend=(3.2, 9500), nacht=(3.2, 9500))[v]
    for i, (a, c) in enumerate(WIN): pane(LEFT, a, c, .82, 2.36, E, K, f'fenster{i}')
    pane(BACK, hop[0], hop[1], hop[2], hop[3], E*.55, K, 'fenster_kueche')
    if day: sun(col, (.80, .42, -.62), 9, 3700, .7)
    if on:
        bulb_light(col, O['stehlampe'].matrix_world, L2, 60, 3250, name='stehlampe'); bulb_light(col, O['konsole'].matrix_world, L1, 22, 3250, name='tischlampe'); world.lamp_light(col, (TAB[0], TAB[1], 1.62), 25, 3250, .11, 'pendel'); world.area(col, (1.40, Y1-.12, 1.40), (1.40, Y1-.3, .9), .6, .04, 5, 3000, 'unterbau'); world.area(col, (.68, Y1-.18, 1.66), (.68, Y1-.3, .9), .3, .1, 4, 3000, 'haube')
    if night: bulb_light(col, O['konsole'].matrix_world, L1, 11., name='tischlampe')
    world.lamp_light(col, RIGHT @ Vector((4.3, .85, 2.35)), dict(tag=22, abend=22, nacht=0.)[v], 2900, .12, 'dielenlicht')
    # invisible bounce so that corners do not go black (stands for the many bounces that are not traced)
    f = world.area(col, (0, -.2, H-.05), (0, -.2, 0), 5.5, 5.5, dict(tag=30, abend=9, nacht=1.6)[v], dict(tag=4600, abend=3100, nacht=8000)[v], 'aufheller', False)
    for o in pl: o.visible_shadow = False
    cycles_setup((.02, .022, .026), 1.)
    return dict(col=col, marks=dict(MARKS), cams=dict(CAMS), exposure=EXP[v], obj=O, variant=v)

def light_actor(target, heading_deg, cam, variant='tag'):
    p = dict(tag=dict(key=25, fill=4.5, rim=18, fill_k=4700, rim_k=4800), abend=dict(key=17, fill=3.2, rim=11, fill_k=4000, rim_k=3100), nacht=dict(key=4.2, fill=.7, rim=3.2, fill_k=8500, rim_k=9000))[variant]
    return actor_light(target, heading_deg, cam, SRC[variant], **p)
