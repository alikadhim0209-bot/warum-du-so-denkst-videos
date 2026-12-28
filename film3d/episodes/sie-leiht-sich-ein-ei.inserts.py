"""Own close-ups of this film. From film3d/:  python3 episodes/sie-leiht-sich-ein-ei.inserts.py [s2 s9 ..] [w=720] [spp=28] [out=dir]"""
import sys, os, math, json, time, traceback
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy
from mathutils import Matrix, Vector
import props as p, props_gfx as G, props_regie as Q, props_insert as I, inserts
from props import MB, pbr, lay, graphic, rx, ry, rz
SL = 'sie-leiht-sich-ein-ei'
def obj(b, S, n, near=True): o = b.obj(n, S.col); return o
def ei(S, x, y, z, seed=1, kipp=(0, 0), farbe=None, s=1.):
    """hen's egg, blunt end down, centre of the thickest part at (x, y, z)"""
    g = np.random.default_rng(seed); f = farbe or ['#c79a76', '#cfa585', '#ba8a66', '#d3ae90'][seed % 4]
    t = np.linspace(0, np.pi, 40); a, c = .0288*s, .0216*s*(1+.02*g.normal()); zz = -a*np.cos(t); r = c*np.sin(t)*(1-.13*zz/a); zz = np.where(zz < 0, zz*.92, zz*1.06)
    b = MB(1); b.lathe(np.c_[np.maximum(r, 1e-5), zz], (0, 0, 0), pbr('ei'+f, f, .46, var=.10, bump=.10, bscale=2600, rvar=.10, sss=.10, vscale=26), 64); o = b.obj('ei', S.col)
    o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(kipp[0]), 4, 'X') @ Matrix.Rotation(math.radians(kipp[1]), 4, 'Y') @ Matrix.Rotation(g.random()*6, 4, 'Z'); bpy.context.view_layer.update(); return o
def becher(S, x, y, farbe='#33587e'):
    b = MB(1); p.lathe(b, [(0, .004), (.012, .004), (.021, 0), (.0235, .002), (.021, .006), (.010, .013), (.0085, .019), (.013, .025), (.021, .032), (.0245, .043), (.0250, .0495), (.0240, .0505), (.0228, .049), (.020, .038), (.012, .031), (0, .029)], (x, y, 0), pbr('becher', farbe, .16, coat=.6, var=.10), 96); return obj(b, S, 'becher')
KA = '#8f8a7e'
def karton(S, x, y, z, nx=5, ny=2, voll=None, yaw=0., deckel=True, seed=0):
    """egg box of grey pulp, open; voll = set of (i, j) that hold an egg"""
    P = .0475; W, D = nx*P+.012, ny*P+.012; m = pbr('pappe_ei', KA, .92, var=.16, bump=.9, bscale=900, vscale=60); X = np.linspace(-W/2, W/2, nx*22+1); Y = np.linspace(-D/2, D/2, ny*22+1); xx, yy = np.meshgrid(X, Y, indexing='ij')
    cx, cy = (np.arange(nx)-(nx-1)/2)*P, (np.arange(ny)-(ny-1)/2)*P; d = np.min([np.hypot(xx-a, yy-b_) for a in cx for b_ in cy], 0); q = np.clip((d-.0125)/(.0305-.0125), 0, 1); zz = .006+.032*q*q*(3-2*q); e = np.minimum(W/2-np.abs(xx), D/2-np.abs(yy)); zz = np.where(e < .003, .033, np.where(e < .008, zz*0+np.maximum(zz, .0325), zz))
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(yaw), 4, 'Z'); b = MB(1); b.grid(np.stack([xx, yy, zz], -1), m, None, True)
    for s in (-1, 1):
        b.quad([(-W/2+.006, s*(D/2-.006), 0), (W/2-.006, s*(D/2-.006), 0), (W/2, s*D/2, .033), (-W/2, s*D/2, .033)], m); b.quad([(s*(W/2-.006), -D/2+.006, 0), (s*(W/2-.006), D/2-.006, 0), (s*W/2, D/2, .033), (s*W/2, -D/2, .033)], m)
    b.box((0, 0, .032), (W+.010, D+.010, .0022), m) if False else None
    if deckel:      # lid folded back, seen from inside
        n = 24; u, v = np.meshgrid(np.linspace(-1, 1, n*2), np.linspace(0, 1, n), indexing='ij'); H = D*.96; tief = .030*np.clip(np.minimum(1-np.abs(u), np.minimum(v, 1-v)*2)*7, 0, 1)**.6; a = math.radians(24); yy2 = D/2+.002+v*H*math.sin(a)+tief*math.cos(a); zz2 = .033+v*H*math.cos(a)-tief*math.sin(a); g = np.stack([u*W/2, yy2, zz2], -1); b.grid(g, m, None, True); b.grid(g+[0, .0012, 0], m, None, False)
    o = b.obj('karton', S.col); o.matrix_world = M; bpy.context.view_layer.update()
    for i in range(nx):
        for j in range(ny):
            if voll is None or (i, j) in voll: c = M @ Vector((cx[i], cy[j], .0375)); k = np.random.default_rng(seed*31+i*7+j); ei(S, *c, seed=seed*31+i*7+j, kipp=(k.normal()*3, k.normal()*3))
    return o
def tuerzettel(S, img, w=.185, dreh=-2.5, breite=.236):
    """sheet taped to Lena's dark green panelled door (same colour as in set_flur)"""
    m = pbr('tuerlack', '#3c4a42', .38, coat=.25, var=.10, bump=.25, bscale=260, vscale=9); b = MB(1); b.box((0, -.020, 0), (1.2, .04, 2.4), m, bevel=.001)
    for s in (-1, 1): b.box((s*.1135, -.045, 0), (.014, .012, 1.4), m, bevel=.005)      # moulding left and right of the panel
    b.obj('tuer', S.col); sz = Q.groesse(img, w); o = p.papier(img, sz, curl=.002, wave=.002, corner=.010); o['bw'], o['bh'] = sz; g = tuple(o['mitte']); o.matrix_world = Matrix.Translation((0, -.0440, 0)) @ Matrix.Rotation(math.radians(dreh), 4, 'Y') @ Matrix.Translation((0, 0, -g[2])); bpy.context.view_layer.update()
    t = pbr('tesa', '#e4dcb8', .25, coat=.7); b = MB(2); b.box((.004, -.0476, sz[1]/2-.004), (.060, .0003, .022), t, rot=ry(4)); b.obj('tesa', S.col); Q.kam(S, (0, -.045, 0), breite, 2, -7, 85, .05); return o
def edding(text, farbe, size=None, seed=1): return graphic('zettel', text=text, farbe='weiss', font='hand7', tinte=farbe, seed=seed, **(dict(size=size) if size else {}))
def dreher(S, x, y, yaw, griff, kreuz, z=.012):
    b = MB(1); m = pbr('griff'+griff, griff, .32, coat=.35, var=.05); st = p.steel(); k = pbr('griff_schwarz', '#1b1c1e', .55); L = .105
    p.lathe(b, [(0, 0), (.009, .0005), (.0132, .004), (.0140, .014), (.0128, .030), (.0138, .055), (.0130, .078), (.0090, .092), (.0084, .098), (.0105, .103), (.0100, L), (0, L)], (0, 0, 0), m, 48); [b.box((.0128*math.cos(a), .0128*math.sin(a), .045), (.0035, .0035, .058), k, rot=rz(math.degrees(a)), bevel=.0012) for a in np.arange(6)*math.pi/3]
    b.tube([(0, 0, L-.002), (0, 0, L+.092)], .0031, st, 24)
    if kreuz: [b.box((0, 0, L+.096), (.0056, .0014, .012), st, rot=rz(a), bevel=.0004) for a in (0, 90)]; b.lathe([(.0031, L+.088), (.0026, L+.098), (.0006, L+.1045)], (0, 0, 0), st, 24)
    else: b.box((0, 0, L+.097), (.0072, .0012, .014), st, bevel=.0003); b.lathe([(.0031, L+.088), (.0016, L+.096)], (0, 0, 0), st, 24)
    o = b.obj('dreher', S.col); o.matrix_world = Matrix.Translation((x, y, z+.0145)) @ Matrix.Rotation(math.radians(yaw), 4, 'Z') @ Matrix.Rotation(math.radians(-90), 4, 'X') @ Matrix.Translation((0, 0, -.10)); bpy.context.view_layer.update(); return o
def s2(S, d): s9(S, d, False)      # the same mug as in s9, nothing else
def s3(S, d): tuerzettel(S, edding('RUHE!\nSie duschen\nzu laut!', (170, 24, 22)))
def s10(S, d): tuerzettel(S, edding('BITTE\nleiser\nduschen.', (24, 26, 38), seed=2), dreh=1.5)
def s9(S, d, note=True):
    """mug with an egg on a paper napkin, a small note in front of it"""
    o = Q.ding('tasse', 0, .035, .0, yaw=-20, farbe='#33587e', drink=None); V = np.array([tuple(o.matrix_world @ v.co) for v in o.data.vertices]); c = V[V[:, 2] < .003, :2]; c = (c.min(0)+c.max(0))/2; o.matrix_world.translation += Vector((-c[0], .035-c[1], 0)); bpy.context.view_layer.update()      # centre of the foot, not of cup + handle
    r, a = np.meshgrid(np.linspace(0, 1, 26), np.linspace(0, 2*np.pi, 90), indexing='ij'); g = np.random.default_rng(3); h = sum(g.normal()*np.sin(k*a+g.random()*6)*r**2 for k in (3, 5, 7)); zz = .062+.012*r**2+.0018*h; rr = .0355*r
    b = MB(1); b.grid(np.stack([rr*np.cos(a), .035+rr*np.sin(a), zz], -1), pbr('serviette', '#efece4', .95, var=.03, bump=.5, bscale=500), None, True); b.obj('serviette', S.col); ei(S, 0, .035, .0885, 1, (3, -4))
    if not note: I._deko(S, .20, .2); return Q.kam(S, (0, .030, .052), .170, 24, -8, 85, .16)
    img = edding('Genau\nEINS! V.', (24, 26, 38), seed=5); Q.blatt(S, img, .078, {}, yaw=5, deko=False, kamera=False, x=.004, y=-.072, curl=.001, wave=.0006); I._deko(S, .20, .2); Q.kam(S, (0, .010, .040), .185, 38, 0, 85, .12)
def s13(S, d):
    """coir doormat with two screwdrivers and a note"""
    import innen; bpy.data.objects.remove(bpy.data.objects['tisch']); b = MB(1); b.box((0, 0, .004), (.62, .46, .016), innen.fabric('matte', '#6b5335', 'floor.carpet-wool', 1.5, 1., 1.5, .5, 0, 1.6), bevel=.004); fl = MB(2); fl.box((0, 0, -.02), (2, 2, .03), innen.tiles('zement', '#c9bda4', .20, .20, grout=(.20, .18, .15), rough=.32, vary=.28, bond=0., gw=.0012, tilt=.12, col2='#4a4c4c', pat='schach', wear=.3)); fl.obj('fliesen', S.col)
    b.obj('matte', S.col); img = edding('Sicher\nist sicher.\nV.', (24, 26, 38), seed=3); Q.blatt(S, img, .125, {}, yaw=4, deko=False, kamera=False, x=0, y=.070, z=.0128, curl=.001, wave=.0008); dreher(S, -.022, -.055, 66, '#b8322a', True, .0118); dreher(S, .022, -.092, 74, '#d8a020', False, .0118); Q.kam(S, (0, .000, .014), .30, 58, 0, 85, .06)
def s16(S, d):
    img = graphic('brief', text='Mutters Apfelkuchen\n4 Äpfel, 3 Eier\nKlingeln Sie ruhig!\nV.', handschrift=True, format='karte', font='hand7', size=165, seed=4, farbe=(24, 30, 74)); tuerzettel(S, img, .185, 1.2, .226)
def s17(S, d):
    """fridge, door open: three boxes of ten eggs"""
    S.exp += .25
    w = pbr('kuehl_weiss', '#e9edef', .32, coat=.3, var=.02); bpy.data.objects.remove(bpy.data.objects['tisch']); gl = p.glass('fach', (.93, .98, .97)); W, T, F = .44, .34, .185; b = MB(1); z0, z1 = -.22, .80
    b.box((0, T/2+.01, (z0+z1)/2), (W+.04, .02, z1-z0), w); [b.box((s*(W/2+.012), 0, (z0+z1)/2), (.024, T, z1-z0), w, bevel=.004) for s in (-1, 1)]; b.box((0, 0, z0), (W, T, .02), w); b.box((0, 0, z1), (W, T, .02), w)
    for i in range(4): z = i*F-.0045-F*0; b.box((0, .01, z), (W-.002, T-.03, .005), gl, bevel=.0012); b.box((0, -T/2+.022, z), (W-.002, .010, .011), w, bevel=.003); [b.box((s*(W/2-.004), .01, z-.008), (.010, T-.04, .008), w, bevel=.002) for s in (-1, 1)]
    b.obj('kuehlschrank', S.col)
    for i in range(3): karton(S, (-.045, .030, -.015)[i], .005, i*F-.0015, yaw=(3, -4, 2)[i], deckel=False, seed=i+1)
    for z in (.62, .30, .10): S.key((0, -.10, z), (0, .06, z-.2), .20, .26, 5200)
    Q.kam(S, (0, -.05, .200), .345, 17, 5, 60, .03)
def s23(S, d): karton(S, 0, 0, 0, yaw=-6, voll={(i, j) for i in range(5) for j in range(2)}-{(3, 0)}, seed=4); I._deko(S, .24, .25) if False else None; Q.kam(S, (0, .012, .028), .315, 46, 0, 85, .06)
def klingel(S, d):
    """bell board, no hand: the button is pressed in and its name plate glows"""
    k = d['fokus']; o = p.make('klingel', namen=d['zeilen'], gedrueckt=k, leuchtet=k); o.location = (0, -.0005, 0); bpy.context.view_layer.update(); z = o['H']/2-.056-o['p']; Q.kam(S, (.004, -.01, z-.012), .118, 5, -13, 85, .07)
EIGEN = dict(s6=klingel, s21=klingel, s2=s2, s3=s3, s9=s9, s10=s10, s13=s13, s16=s16, s17=s17, s23=s23)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); e = json.load(open(f'episodes/{SL}.json'))
    for k, f in EIGEN.items(): Q.R[f'{SL}/{k}'] = f
    for s in e['shots']:
        if s['type'] != 'insert' or (A and s['id'] not in A): continue
        t = time.time()
        try: inserts.eins(dict(slug=SL, shot=s['id'], insert=s['insert']), f"{O.get('out') or R+'/inserts'}/{SL}/{s['id']}.jpg", int(O.get('w', 720)), int(O.get('spp', 28))); print('OK', s['id'], round(time.time()-t), 's', flush=True)
        except Exception: traceback.print_exc(); print('FEHLER', s['id'], flush=True)
