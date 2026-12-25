"""set_altstadt.py - the old-town street of world.py as a film set: marks, cameras, a market stall with knitwear and a bench.

    import set_altstadt as S
    s = S.build('daemmerung'|'tag')                       # after common.reset(); -> dict(col, marks, cams, exposure, world, variant)
    S.light_actor(target, heading, cam, variant)          # the light rig of world.light_people turned towards the camera in use
    S.use_cam(s, 'mitte'); S.hide_wild(cam, target)

'daemmerung' = street lamps, bulb strings, wet stones.  'tag' = dry stones, sun from the far end of the street (back light), open sky as key.
Stall and bench are near only for their own marks (obj['marks']).  Texts and goods are invented; assets: assets/world, assets/buero (knit texture)."""
import bpy, os, math, time as _time
import numpy as np
from mathutils import Matrix, Vector
import world as w
from world import MB, P, new_mat, finish, uvn, posn, srgb, area, text
from set_buero import blob, bent, hide_wild as _hide, use_cam, T as TB, Rx, Ry, Rz
SUN_AZ = 84                                                       # degrees from +X, sun height 48
SX, SY, SA = 1.42, 3.05, -10                                      # stall centre, heading of the seller
BX, BY, BA = 1.50, -1.45, -18                                     # bench
def _fw(a): h = math.radians(a); return Vector((math.sin(h), -math.cos(h), 0))
def gz(x, y): return float(w.ground_height(np.array([float(x)]), np.array([float(y)]))[0])
def _marks():
    f = _fw(SA); s = (SX-f.x*.78, SY-f.y*.78); m = dict(mitte=(0, .1, 0, 0, 'stand'), links=(-.72, .08, 0, 14, 'stand'), rechts=(.70, .0, 0, -16, 'stand')); m['stand'] = (s[0], s[1], gz(*s), SA, 'stand'); m['kunde'] = (SX+f.x*.88, SY+f.y*.88, gz(SX+f.x*.88, SY+f.y*.88), SA+180, 'stand'); m['paar_l'] = (-.52, .05, 0, 58, 'stand'); m['paar_r'] = (.56, .05, 0, -58, 'stand'); m['vor_bank'] = (.42, -2.75, 0, 140, 'stand'); m['bank'] = (BX, BY, gz(BX, BY)+.455, BA, 'sit'); return m
CAMS = dict(totale=((-.10, -6.6, 1.55), (.22, 0, 1.52), 42, 5.6), mitte=((.12, -2.75, 1.58), (0, .1, 1.45), 60, 2.8), links=((-.20, -2.65, 1.58), (-.72, .08, 1.45), 60, 2.8), rechts=((.05, -2.70, 1.58), (.70, 0, 1.45), 60, 2.8), stand=((1.72, .55, 1.56), (1.54, 3.80, 1.36), 45, 2.8), kunde=((1.86, 5.15, 1.62), (1.30, 2.2, 1.40), 48, 2.8), bank=((1.05, -4.15, 1.20), (1.48, -1.45, .98), 45, 2.8), stand_total=((-.35, -1.35, 1.5), (1.25, 3.2, 1.12), 34, 4.0))

def materials(M, day):
    K = {}
    def knit(name, h, st=.014):
        """hand-knitted wool: rows of V stitches (st = stitch width), uneven dye, fluffy sheen"""
        m, n = new_mat('a_'+name); u = n('ShaderNodeSeparateXYZ', None, _0=uvn(n)); ps = posn(n); a = n.m('PINGPONG', n.m('MULTIPLY', u.outputs[0], 1/st), .5); a = n.m('MULTIPLY', a, 2); q = n.m('FRACT', n.m('ADD', n.m('MULTIPLY', u.outputs[1], 1.25/st), n.m('MULTIPLY', a, .8)))
        ht = n.m('MULTIPLY', n.m('POWER', n.m('SINE', n.m('MULTIPLY', a, math.pi)), .6), n.m('POWER', n.m('SINE', n.m('MULTIPLY', q, math.pi)), .5)); c = n.mix(1, srgb(h), n.ramp(ht, .1, .8, .42, 1.18), 'MULTIPLY'); c = n.mix(1, c, n.ramp(n.noise(ps, 26, 4), .3, .7, .82, 1.12), 'MULTIPLY'); finish(n, P(n, Base_Color=c, Roughness=.92, Sheen_Weight=.35, Sheen_Roughness=.5, Specular_IOR_Level=.2, Normal=n.bump(ht, .0022, .9))); K[name] = m
    for k, h in dict(senf='#c08a2a', beere='#7c2742', petrol='#22525a', creme='#d8ccb2', grau='#77797a', rost='#a34a26', tanne='#2f4a35', rosa='#c48d8d', blau='#34486e', marine='#22304f', natur='#a88d68').items(): knit(k, h)
    def wood(name, h, rough=.6):
        m, n = new_mat('a_'+name); uv = uvn(n); ps = posn(n); g = n.grey(n.img('oak_col.png', uv)); c = n.mix(1, srgb(h), n.ramp(g, .05, .5, .5, 1.4), 'MULTIPLY'); c = n.mix(n.ramp(n.noise(ps, 5, 5), .5, .8, 0, .55), c, srgb('#6e675c')); finish(n, P(n, Base_Color=c, Roughness=n.ramp(n.noise(ps, 18, 4), .3, .7, rough-.15, rough+.12), Normal=n.nmap('oak_nor.png', uv, .9))); K[name] = m
    wood('holz', '#8a6238'); wood('latte', '#7a4b2a', .5); wood('kiste', '#a9814f')
    m, n = new_mat('a_tuch'); ps = posn(n); wv = n.m('MULTIPLY', n.noise(n.scale(uvn(n), (900, 40, 1)), 1, 1), .5); c = n.mix(n.ramp(n.noise(ps, 3, 4), .3, .75), srgb('#5b2630'), srgb('#47202a')); finish(n, P(n, Base_Color=c, Roughness=.9, Sheen_Weight=.2, Normal=n.bump(wv, .001, .4))); K['tuch'] = m
    m, n = new_mat('a_dach'); u = n('ShaderNodeSeparateXYZ', None, _0=uvn(n)); st = n.ramp(n.m('PINGPONG', u.outputs[0], .16), .078, .082); c = n.mix(st, srgb('#e3d9c4'), srgb('#35544a')); c = n.mix(n.ramp(n.noise(posn(n), 4, 5), .5, .8, 0, .35), c, srgb('#6d675a')); finish(n, n('ShaderNodeMixShader', None, _0=.38, _1=P(n, Base_Color=c, Roughness=.85), _2=n('ShaderNodeBsdfTranslucent', None, Color=c))); K['dach'] = m
    m, n = new_mat('a_korb'); uv = n.scale(uvn(n), (60, 60, 1)); wv = n('ShaderNodeTexChecker', None, Vector=uv, Scale=1.0); c = n.mix(wv.outputs[1], srgb('#a37a48'), srgb('#6b4a28')); finish(n, P(n, Base_Color=c, Roughness=.7, Normal=n.bump(wv.outputs[1], .004, .8))); K['korb'] = m
    K['papier'] = w.mat_simple('a_pap', srgb('#e8dfca'), .8); K['tinte'] = w.mat_simple('a_tin', srgb('#2b2320'), .7); K['eisen'] = w.mat_simple('a_eis', srgb('#22272a'), .45, .6); return K

# ------------------------------------------------------------------ goods
def folded(b, c, s, mat, rot=0, seed=0, collar=False):
    """one folded jumper: rounded slab, front edge with two visible layers, slightly slumped"""
    g = np.random.default_rng(seed); q = g.random(3)*6; R = Rz(rot+g.normal()*.05); f = lambda Q: Q+np.stack([.004*np.sin(Q[..., 1]*30+q[0]), .005*np.sin(Q[..., 0]*22+q[1]), .006*np.sin(Q[..., 0]*14+q[2])*np.sin(Q[..., 1]*17+q[0])-.10*s[2]*np.exp(-(Q[..., 0]/.012)**2)*(Q[..., 2] > 0)], -1)
    blob(b, (c[0], c[1], c[2]+s[2]*.27), (s[0], s[1], s[2]*.52), mat, .30, R, f, 12, 28); blob(b, (c[0]+g.normal()*.004, c[1]+g.normal()*.004, c[2]+s[2]*.75), (s[0]*.985, s[1]*.98, s[2]*.52), mat, .30, R, f, 12, 28)
    if collar:                                                                     # ribbed roll neck lying on top, open towards the back
        th = np.linspace(0, 2*np.pi, 41); [b.tube([np.asarray(c)+R @ np.array([.078*np.cos(t), .012*0+s[1]*.16+(.034+.004*k)*np.sin(t), s[2]*1.0+.004+.009*k+.010*(np.sin(t) > 0)*np.sin(t)]) for t in th], .0095-.001*k, mat, 10, caps=False) for k in range(3)]
def scarf_hang(b, x, y, z, wd, L, mat, seed, fringe=None):
    """scarf over a rail (rail along local x): both ends hang down, soft folds, fringes"""
    g = np.random.default_rng(seed); q = g.random(6)*6; t = np.linspace(-1, 1, 44); u = np.linspace(-.5, .5, 17); A, U = np.meshgrid(t, u, indexing='ij'); L2 = L*(.86+.1*g.random()); s = np.abs(A); ln = np.where(A < 0, L, L2); drop = np.clip(s*ln-.03, 0, None); side = np.sign(A)*np.minimum(.018+.012*s, s*ln*.7+.0)
    fold = .013*np.sin(U*19+q[0]+drop*1.3)+.007*np.sin(U*37+q[1]); X = x+U*wd*(1-.18*np.clip(drop/.5, 0, 1)*0+.05*np.sin(drop*5+q[2]))+.012*np.sin(drop*4+q[3]); Y = y+side+fold*np.clip(drop/.12+.25, 0, 1)*np.where(A < 0, 1, -1); Z = z+.016-drop-.004*np.sin(U*8); b.grid(np.stack([X, Y, Z], -1), mat, np.stack([U*wd, A*L], -1))
    for e in (0, -1):
        for k in range(1, 16): p = np.array([X[e, k], Y[e, k], Z[e, k]]); b.tube([p, p+[g.normal()*.003, g.normal()*.003, -.03], p+[g.normal()*.006, g.normal()*.006, -.06-g.random()*.012]], [.0028, .0024, .0016], fringe or mat, 5)
def tag(b, K, col, X, p, s, rot=0, tilt=-.35, wd=.13, size=.042):
    R = Rz(rot) @ Rx(tilt); b.box(p, (wd, .002, wd*.62), K['papier'], R, .0004); q = np.array(p)+R @ np.array([0, -.0016, 0]); ls = s.split('\n'); f = '/usr/share/fonts'
    for i, l in enumerate(ls): m = np.eye(4); m[:3, :3] = R @ Rx(math.pi/2); m[:3, 3] = q+R @ np.array([0, 0, ((len(ls)-1)/2-i)*size*1.05]); o = text(l, size, K['tinte'], col, X @ Matrix(m), bold=True, depth=.0003); o['_mit'] = 1
def stall(col, M, K, day, ware=None):
    """1.9 m trestle table with canopy; local frame: customer side -Y, seller at y=+.78"""
    X = Matrix.Translation((SX, SY, 0)) @ Matrix.Rotation(math.radians(SA), 4, 'Z'); z0 = min(gz(SX+a, SY+c) for a in (-.9, 0, .9) for c in (-.5, 0, .5)); g = np.random.default_rng(3); before = set(o.name for o in col.objects); L, D, H = 1.90, .84, .80; b = MB(301)
    for k in range(6): b.box((0, -D/2+.07+k*.14, H-.012), (L, .134, .022), K['holz'], bevel=.003)
    for x in (-L/2+.12, L/2-.12):
        for s in (-1, 1): b.box((x, s*.19, (H+z0)/2-.02), (.045, .06, H-z0-.03), K['holz'], Rx(s*.16), .004)
        b.box((x, 0, .34), (.035, .36, .05), K['holz'], bevel=.003); b.box((x, 0, H-.05), (.06, D-.06, .05), K['holz'], bevel=.003)
    P_ = [(sx*(L/2+.02), sy) for sx in (-1, 1) for sy in (-D/2-.02, D/2+.02)]
    for x, y in P_: h = 2.18 if y < 0 else 2.42; b.box((x, y, (h+z0)/2), (.045, .045, h-z0), K['holz'], bevel=.004)
    for y, h in ((-D/2-.02, 2.16), (D/2+.02, 2.40)): b.box((0, y, h), (L+.16, .04, .05), K['holz'], bevel=.004)
    for x in (-L/2-.02, L/2+.02): d = np.array([D+.04, .24]); b.box((x, 0, 2.28), (.035, float(np.hypot(*d)), .045), K['holz'], Rx(math.atan2(.24, D+.04)), .004)
    b.tube([(-L/2, .10, 1.86), (L/2, .10, 1.86)], .014, K['holz'], 10) if False else None
    for sx in (-1, 1): b.tube([(sx*(L/2+.02), -D/2-.02, 1.72), (sx*(L/2+.02), D/2+.02, 1.72)], .012, M['iron'], 10)
    b.obj('stand_gestell', col, X); b = MB(302)                                   # cloth: top and front drop with folds
    u = np.linspace(-L/2-.012, L/2+.012, 90); v = np.linspace(0, 1, 24); U, V = np.meshgrid(u, v, indexing='ij'); dz = V*.60; f = np.clip(dz/.1, 0, 1); Y = -D/2-.012-f*(.018+.020*np.sin(U*17+1.2*np.sin(U*5))*(.4+dz)+.010*np.sin(U*41)*dz); b.grid(np.stack([U, Y, H+.004-dz-.006*np.sin(U*9)*V], -1), K['tuch'], np.stack([U, dz], -1), flip=False); y = np.linspace(-D/2-.012, D/2, 12); U, Yy = np.meshgrid(u, y, indexing='ij'); b.grid(np.stack([U, Yy, H+.004+.0015*np.sin(U*13+Yy*9)], -1), K['tuch'], np.stack([U, Yy], -1)); b.obj('stand_tuch', col, X)
    b = MB(303); u = np.linspace(-L/2-.14, L/2+.14, 70); v = np.linspace(0, 1, 16); U, V = np.meshgrid(u, v, indexing='ij'); sag = -.028*np.sin(np.pi*V)*np.abs(np.sin((U+L/2)*np.pi/(L/2)))-.012*np.sin(U*3); b.grid(np.stack([U, -D/2-.16+V*(D+.30), 2.175+V*.255+.02+sag], -1), K['dach'], np.stack([U, V*1.1], -1)); vr = np.linspace(0, 1, 5); u = np.linspace(-L/2-.14, L/2+.14, 160); U, Q = np.meshgrid(u, vr, indexing='ij'); dr = .11+.03*np.abs(np.cos(U*np.pi/.32)); b.grid(np.stack([U, -D/2-.16-.012*np.sin(U*9)*Q, 2.19-dr*Q], -1), K['dach'], np.stack([U, Q*.12], -1)); b.obj('stand_dach', col, X)
    if ware: return stall_schals(col, M, K, X, H, D, L, ware, before)
    b = MB(304); cs = list('0123456789'); N_ = ['creme', 'senf', 'beere', 'petrol', 'grau', 'rost', 'tanne', 'rosa', 'blau', 'natur']      # goods: folded jumpers in stacks, scarves, caps, basket with gloves
    for i, (x, y, n, w_) in enumerate(((-.72, .10, 4, .30), (-.36, .12, 3, .29), (.02, .14, 5, .30), (-.60, -.24, 6, .28), (-.17, -.22, 8, .27))):
        z = H+.006; r = g.normal()*.04
        if i > 2:                                                                  # the front row: tall stacks of folded scarves, mostly blue, fringes hanging out
            for k in range(n):
                h = g.uniform(.024, .030); m_ = K[('blau', 'blau', 'petrol', 'blau', 'marine')[(k*3+i) % 5]]; cx = x+g.normal()*.006; folded(b, (cx, y+g.normal()*.005, z), (w_, .20, h), m_, r, i*10+k)
                if k % 2: [b.tube([(cx+q, y-.090, z+h*.6), (cx+q+g.normal()*.002, y-.108, z+h*.45), (cx+q+g.normal()*.004, y-.114, z-.012-g.random()*.012)], [.0028, .0024, .0016], m_, 5) for q in np.linspace(-w_*.40, w_*.40, 17)]
                z += h*.93
            continue
        for k in range(n): h = g.uniform(.040, .056); folded(b, (x+g.normal()*.006, y+g.normal()*.006, z), (w_, .27, h), K[N_[(i*3+k*2+(k > 2)) % 10]], r, i*10+k, k == n-1); z += h*.93
    for k in range(5): folded(b, (.42+.0*k+g.normal()*.006, .20+g.normal()*.006, H+.006+k*.026), (.24, .17, .028), K[N_[(k*3+1) % 10]], .06, 80+k)
    for k in range(6):                                                             # rolled scarves standing side by side in a crate
        x, y = .36+.105*(k % 3), -.27+.115*(k//3); r = np.linspace(.004, .049, 5); [b.lathe([(rr, .0), (rr+.007, .0), (rr+.008, .125+.004*math.sin(k+q)), (rr+.004, .132), (rr, .125)], (x, y, H+.02), K[N_[(k*7+2) % 10]], 20) for q, rr in enumerate(r)]
    for (cx, cy, wx, wy, hz) in ((.465, -.212, .35, .26, .085),):
        b.box((cx, cy, H+.012), (wx, wy, .010), K['kiste'], bevel=.001); [b.box((cx, cy+s*wy/2, H+.010+hz/2), (wx+.02, .010, hz), K['kiste'], bevel=.001) for s in (-1, 1)]; [b.box((cx+s*wx/2, cy, H+.010+hz/2), (.010, wy, hz), K['kiste'], bevel=.001) for s in (-1, 1)]
    c = (.80, .06, H+.004); a = np.linspace(0, 1, 9); b.lathe([(.001, .004), (.105, .004), (.125, .06), (.142, .13), (.147, .135), (.135, .135), (.118, .06), (.10, .012), (.001, .012)], c, K['korb'], 40); b.tube([(c[0]+.143*math.cos(t), c[1], c[2]+.13+.15*math.sin(t)) for t in np.linspace(0, np.pi, 18)], .007, K['korb'], 8)
    for k in range(9): a = g.uniform(0, 6.3); r = g.uniform(0, .075); p = (c[0]+r*math.cos(a), c[1]+r*math.sin(a), c[2]+.10+.010*k); m = K[N_[(k*3) % 10]]; R = Rz(g.uniform(0, 6)) @ Rx(g.normal()*.25); blob(b, p, (.085, .155, .024), m, .6, R, None, 9, 16); blob(b, np.array(p)+R @ np.array([.045, -.01, .004]), (.034, .075, .022), m, .7, R @ Rz(-.5), None, 7, 12)
    for k, (x, y, m, m2) in enumerate(((.74, -.28, 'rost', 'creme'), (.87, -.20, 'blau', 'grau'))):                                       # bobble caps
        th = np.linspace(0, np.pi/2, 12); rib = lambda Q: Q
        b.lathe([(.085, .0), (.092, .012), (.092, .042), (.086, .05)]+[(.088*math.cos(t)**.8+.001, .05+.085*math.sin(t)) for t in th], (x, y, H+.006), K[m], 30); blob(b, (x, y, H+.158), (.058, .058, .054), K[m2], 1.0, None, lambda Q: Q*(1+.10*np.sin(Q[..., :1]*260)*np.sin(Q[..., 1:2]*240)*np.sin(Q[..., 2:]*250)), 14, 22)
    b.obj('stand_ware', col, X); b = MB(305); xs = [(-.40, 'beere'), (-.22, 'senf'), (-.04, 'petrol'), (.14, 'creme'), (.30, 'rost')]
    for sx, off in ((-1, 0), (1, 5)):                                              # scarves on the side rails (rail runs along y)
        bb = MB(306+off); [scarf_hang(bb, x_, 0, 1.72, .125, g.uniform(.42, .62), K[N_[(k*3+off) % 10]], 40+k+off, None) for k, x_ in enumerate((-.32, -.17, -.02, .13, .28))]; bb.obj('stand_schals', col, X @ Matrix.Translation((sx*(L/2+.02), 0, 0)) @ Matrix.Rotation(math.pi/2, 4, 'Z'))
    b.box((0, -D/2-.05, 2.02-.0), (.92, .016, .15), K['latte'], bevel=.004); [b.tube([(q*.40, -D/2-.05, 2.09), (q*.40, -D/2-.03, 2.16)], .002, M['iron'], 5) for q in (-1, 1)]
    if True:                                                                       # one string of small lamps under the front edge
        pp = [(x, -D/2-.03, 2.125-.045*abs(math.sin((x+L/2)*np.pi/.62))) for x in np.linspace(-L/2, L/2, 60)]; b.tube(pp, .0028, M['rubber'], 5)
        for x, y, z in pp[3::6]: b.lathe([(.001, -.050), (.012, -.043), (.015, -.028), (.007, -.012), (.006, 0)], (x, y, z), M['bulb'], 10)
    b.obj('stand_schild', col, X); m = np.eye(4); m[:3, :3] = Rx(math.pi/2); m[:3, 3] = (0, -D/2-.0595, 2.02); text('Handgestricktes', .098, M['cream'], col, X @ Matrix(m), bold=True, depth=.001)
    b = MB(309); [tag(b, K, col, X, p, s, r) for p, s, r in (((-.37, -.375, H+.046), 'Pullover\n59 €', .05), ((.215, -.385, H+.046), 'Schals\n10 €', -.04), ((.72, -.395, H+.046), 'Mützen\n19 €', -.1))]; b.box((-.55, .02, z0+.16), (.42, .32, .30), K['kiste'], bevel=.004); b.box((.35, .05, z0+.12), (.36, .30, .22), K['kiste'], bevel=.004); [folded(b, (-.55, .02, z0+.305+k*.045), (.34, .26, .05), K[N_[(k*4+3) % 10]], .1, 200+k) for k in range(2)]; b.obj('stand_kisten', col, X)
    obs = [o for o in col.objects if o.name not in before]
    for o in obs: o['near'] = 1; o['marks'] = 'stand,kunde'
    return obs, X
def stall_schals(col, M, K, X, H, D, L, ware, before):
    """the stall sells nothing but blue scarves: 'schals' = about 30 in stacks, 'schild' = the same with the cardboard sign, 'wenig' = 7 left, 'leer' = only the last, crooked one"""
    b = MB(304); g = np.random.default_rng(9); S_ = {'schals': (6, 5, 6, 5, 6), 'schild': (6, 5, 3, 5, 6), 'wenig': (0, 3, 0, 4, 0), 'leer': ()}[ware]
    def fr(cx, y, z, h, w_, m_, r):
        c, s = math.cos(r), math.sin(r); P = lambda a, q, zz: (cx+a*c-q*s, y+a*s+q*c, zz)
        [b.tube([P(q, -.098, z+h*.6), P(q+g.normal()*.002, -.116, z+h*.45), P(q+g.normal()*.004, -.123, z-.010-g.random()*.010)], [.0028, .0024, .0016], m_, 5) for q in np.linspace(-w_*.40, w_*.40, 17)]
    for i, n in enumerate(S_):
        x = -.72+.36*i; y = -.17+(.02 if i % 2 else 0); z = H+.006; r = g.normal()*.05
        for k in range(n):
            h = g.uniform(.030, .038); cx = x+g.normal()*.007; folded(b, (cx, y+g.normal()*.006, z), (.28, .22, h), K['blau'], r, i*10+k)
            if k % 2 == 0: fr(cx, y, z, h, .28, K['blau'], r)
            z += h*.93
    if ware == 'leer': folded(b, (.02, -.12, H+.006), (.285, .225, .036), K['blau'], .13, 77); fr(.02, -.12, H+.006, .036, .285, K['blau'], .13)
    b.obj('stand_ware', col, X)
    if ware == 'schild':
        import adapt; o = adapt.prop(dict(kind='schild', data=dict(material='pappe'), graphic=dict(kind='preisschild', data=dict(text='Schals 10 €')))); [c.objects.unlink(o) for c in list(o.users_collection)]; col.objects.link(o); o.name = 'stand_pappschild'; o.matrix_world = X @ Matrix.Translation((0, -.335, H+.012-min(v.co.z for v in o.data.vertices))) @ Matrix.Rotation(-.16, 4, 'X')
    b = MB(305); b.box((0, -D/2-.05, 2.02), (.92, .016, .15), K['latte'], bevel=.004); b.obj('stand_brett', col, X); m = np.eye(4); m[:3, :3] = Rx(math.pi/2); m[:3, 3] = (0, -D/2-.0595, 2.02); text('Handgestricktes', .098, M['cream'], col, X @ Matrix(m), bold=True, depth=.001)
    obs = [o for o in col.objects if o.name not in before]
    for o in obs: o['near'] = 1; o['marks'] = 'stand,kunde'
    return obs, X
def bench(col, M, K):
    """street bench: cast-iron sides, wooden slats; seat top .455 m, sitter faces local -Y, pelvis at the origin"""
    z0 = gz(BX, BY); X = Matrix.Translation((BX, BY, z0)) @ Matrix.Rotation(math.radians(BA), 4, 'Z'); b = MB(320); I = K['eisen']; W = 1.62; g = np.random.default_rng(6)
    for x in (-W/2+.12, W/2-.12):
        b.tube(bent([(x, -.30, .0), (x, -.27, .25), (x, -.25, .415), (x, .16, .400), (x, .20, .39)], .07), .017, I, 10); b.tube(bent([(x, .34, .0), (x, .20, .22), (x, .18, .40), (x, .27, .66), (x, .33, .86)], .10), .017, I, 10); b.tube(bent([(x, -.29, .12), (x, 0, .20), (x, .26, .12)], .16), .012, I, 8); b.tube(bent([(x, .245, .62), (x, -.05, .655), (x, -.25, .64), (x, -.27, .42)], .07), .014, I, 10); [b.lathe([(.001, 0), (.034, 0), (.034, .008), (.018, .016), (.001, .016)], (x, y, 0), I, 14) for y in (-.30, .34)]
    for k in range(5): b.box((g.normal()*.002, -.235+k*.090, .437-.004*k+g.normal()*.001), (W, .078, .032), K['latte'], Rx(-.03), .006)
    for k in range(3): z = .55+k*.115; b.box((g.normal()*.002, .218+k*.043, z), (W, .026, .092), K['latte'], Rx(-.36), .006)
    for x in (-W/2+.12, W/2-.12):
        for k in range(5): b.lathe([(.007, 0), (.006, .003), (.001, .004)], (x, -.235+k*.09, .4535-.004*k), I, 10)
    o = b.obj('bank', col, X); o['near'] = 1; o['marks'] = 'bank'; return o

def back_walk(col, M):
    """pavement in front of the house that closes the street behind the cameras (world.py leaves a gap there, seen from the mark kunde)"""
    b = MB(330); g = np.random.default_rng(12); b.box((0, -13.65, .03), (18, 3.1, .10), M['stone_dark'], bevel=.004); y = -12.13
    for x in np.arange(-8.6, 8.7, 1.0): b.box((x, y, .035), (.992, .15, .15), M['stone_grey'], Rz(g.normal()*.002), .012)
    for j in range(5):
        for x in np.arange(-8.8+.45*(j % 2), 8.8, .9): b.box((x, y-.38-j*.6, .062+g.normal()*.0015), (.892, .592, .08), M['stone_grey'], Rz(g.normal()*.002), .006)
    b.obj('gehweg_hinten', col)

def build(variant='daemmerung', people=True, quality='final', ware=None):
    t0 = _time.time(); day = variant == 'tag'; W = w.build_world(quality, 'day' if day else 'dusk', people=people, post=False, wet=.09 if day else None); col = W['collection']; col.name = 'SET'; M = W['materials']; K = materials(M, day); obs, X = stall(col, M, K, day, ware); bench(col, M, K); back_walk(col, M)
    for o in col.objects:
        if o.type == 'MESH' and not o.get('near') and (o.name[:1] in 'LR' and o.name[1:2].isdigit() or o.name.startswith('back')): o['wild'] = 1; o['gruppe'] = o.name.split('.')[0]
    if day: daylight(W, M)
    else:                                                                          # lamps of the stall
        a = area(col, X @ Vector((0, -.18, 2.08)), X @ Vector((0, 0, .8)), 1.6, .25, 26, 2600, 'stand_licht', False); a.data.spread = math.radians(140); W['lights']['stand'] = a
    bpy.context.view_layer.update(); print(f'set_altstadt {variant}: {_time.time()-t0:.1f}s'); return dict(col=col, marks=_marks(), cams=dict(CAMS), exposure=.35 if not day else 1.65, world=W, variant=variant)
def daylight(W, M):
    """turns the sky so that its sun stands over the far end of the street, dims lamps that nobody would notice by day"""
    for n in W['sky'].node_tree.nodes:
        if n.type == 'BACKGROUND':                                                                                       # tame the sun a little: a camera would expose for the shade
            nt = W['sky'].node_tree; l = n.inputs['Color'].links[0].from_socket; q = nt.nodes.new('ShaderNodeVectorMath'); q.operation = 'MINIMUM'; q.inputs[1].default_value = (6500, 5450, 4000); nt.links.new(l, q.inputs[0]); nt.links.new(q.outputs[0], n.inputs['Color']); n.inputs['Strength'].default_value = 2.1
        if n.type == 'MAPPING': n.inputs['Rotation'].default_value[2] = math.radians(-34.2-SUN_AZ)
    m = bpy.data.materials.get('w_cobble')                                             # dry stone in full sun: a little darker and warmer than the wet version
    for l in [l for l in m.node_tree.links if l.to_socket.name == 'Base Color']:
        f = l.from_socket; t = l.to_socket; q = m.node_tree.nodes.new('ShaderNodeVectorMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = (.66, .60, .52); m.node_tree.links.new(f, q.inputs[0]); m.node_tree.links.new(q.outputs[0], t)
    for k in ('room', 'curtain'):
        for n in M[k].node_tree.nodes:
            if n.type == 'EMISSION': m = n.inputs['Strength'].links[0].from_node; m.inputs[1].default_value *= .8
    for k, v in dict(bulb=.12, lamp=.25, candle=.6).items():
        for n in M[k].node_tree.nodes:
            if n.type == 'EMISSION': n.inputs['Strength'].default_value = v; n.inputs['Color'].default_value = (.62, .55, .44, 1) if k == 'bulb' else n.inputs['Color'].default_value
def light_actor(target, heading, cam, variant='daemmerung', strength=1.2):
    """same rig as world.light_people, turned so that it always works for the camera in use; by day: open sky as soft key, warm sun from behind"""
    c = bpy.data.collections.get('A_ACTOR_LIGHT') or bpy.data.collections.new('A_ACTOR_LIGHT')
    if c.name not in bpy.context.scene.collection.children: bpy.context.scene.collection.children.link(c)
    T_, C = Vector(target), Vector(cam); v = C-T_; v.z = 0; dist = v.length; R = Matrix.Rotation(math.atan2(v.y, v.x)+math.pi/2, 3, 'Z'); k = strength*(.78 if dist < 2.2 else 1.0); f = .8 if dist < 2.2 else 1.0; at = lambda x, y, z: T_+R @ Vector((x, y, z))
    st = (T_-Vector((SX, SY, T_.z))).length < 1.25 and v.dot(_fw(SA)) > 0; kz = lambda z: .10 if st else z; ks = 1.5 if st else 1.0                    # under the canopy: key from eye level, it would hit the sign otherwise
    if variant == 'tag':
        s = 1 if (R @ Vector((1, 0, 0))).y < 0 else -1; q = math.radians(SUN_AZ); sun = Vector((math.cos(q)*.67, math.sin(q)*.67, .74)); fr = float(np.clip(.6-1.1*v.normalized().dot(Vector((math.cos(q), math.sin(q), 0))), .06, 1))     # fr: the sun is a rim light only while it stands behind the actor
        return [area(c, at(-1.5, -1.7, kz(.95)), T_, 1.7, 1.7, 13*k*(1+(ks-1)*.35), 5300, 'a_key'), area(c, at(1.9, -2.0, .5), T_, 2.0, 2.0, 4.5*k, 4300, 'a_fill', False), area(c, T_+sun*3.2, T_, .30, .30, 120*k*fr, 4000, 'a_rim', False)]
    return [area(c, at(-2.3*f, -1.75*f, kz(.55*f)), T_, 1.1, 1.5, 74*k*ks, 3100, 'a_key'), area(c, at(1.8, -2.6, 2.2), T_, 3.0, 2.2, 17*k, 7200, 'a_fill', False), area(c, at(1.5, 2.3, 1.35), T_, .45, .6, 80*k, 2700, 'a_rim', False)]
def hide_wild(cam, target, col=None): return _hide(cam, target, col)
